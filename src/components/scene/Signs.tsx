"use client";

import { useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import { signBand, toWorld, type BlockSpec, type LogoSign, type Vec3 } from "@/lib/world";
import { Block } from "./primitives";

const MARGIN = 0.22; // wall left beside the sign at each corner
const DEPTH = 0.1; // how far the sign box stands off the wall
const BORDER = 0.06; // dark frame showing around the printed panel
const FRAME = "#23262f";
const PX = 320; // texture pixels per world unit
const TEXT = 0.3 * PX; // font size of the organisation name
const PAD = 0.08 * PX; // space kept clear inside the panel's edge
const GAP = 0.07 * PX; // space between the logo and the name

/** The site's display font (Space Grotesk), under the family name next/font gave it. */
function displayFont(): string {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-space-grotesk").trim();
  return family ? `${family}, sans-serif` : "sans-serif";
}

type Rect = [x: number, y: number, w: number, h: number];

/**
 * The part of a logo image that is not its plain background (the colour of its corner,
 * or transparency), so margins inside the file do not shrink the logo on the sign.
 */
function contentBounds(img: HTMLImageElement): Rect {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return [0, 0, w, h];
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, w, h).data;
  const [r0, g0, b0, a0] = [data[0], data[1], data[2], data[3]];
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const ink =
        a0 < 128
          ? data[i + 3] > 24
          : data[i + 3] > 24 && Math.abs(data[i] - r0) + Math.abs(data[i + 1] - g0) + Math.abs(data[i + 2] - b0) > 48;
      if (!ink) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  return maxX < 0 ? [0, 0, w, h] : [minX, minY, maxX - minX + 1, maxY - minY + 1];
}

type Logo = { image: HTMLImageElement; bounds: Rect };
const loading = new Map<string, Promise<Logo | null>>();

/** Loads a logo image once and measures its visible content; null if it cannot be loaded. */
function loadLogo(src: string): Promise<Logo | null> {
  let logo = loading.get(src);
  if (!logo) {
    const image = new Image();
    image.src = src;
    logo = image.decode().then(
      () => ({ image, bounds: contentBounds(image) }),
      () => null,
    );
    loading.set(src, logo);
  }
  return logo;
}

/** Draws a logo's visible content centred in a square canvas of side `size`. */
function drawCentred(g: CanvasRenderingContext2D, { image, bounds }: Logo, size: number) {
  const [sx, sy, sw, sh] = bounds;
  const s = size / Math.max(sw, sh);
  g.imageSmoothingQuality = "high";
  g.drawImage(image, sx, sy, sw, sh, (size - sw * s) / 2, (size - sh * s) / 2, sw * s, sh * s);
}

/** Draws the panel: the logo on the first line, the organisation name on the next, centred together. */
function paint(canvas: HTMLCanvasElement, sign: LogoSign, name: string, logo: Logo | null) {
  const g = canvas.getContext("2d");
  if (!g) return;
  const { width: W, height: H } = canvas;
  g.fillStyle = sign.background;
  g.fillRect(0, 0, W, H);

  // The name, shrunk if it would not fit the width.
  let size = TEXT;
  g.font = `700 ${size}px ${displayFont()}`;
  const textWidth = g.measureText(name).width;
  if (textWidth > W - 2 * PAD) {
    size *= (W - 2 * PAD) / textWidth;
    g.font = `700 ${size}px ${displayFont()}`;
  }
  const ascent = size * 0.75;
  const nameHeight = ascent + size * 0.2; // ascenders down to descenders

  // The logo, as large as fits above the name.
  let lw = 0;
  let lh = 0;
  if (logo) {
    const [, , bw, bh] = logo.bounds;
    const s = Math.min((W - 2 * PAD) / bw, (H - 2 * PAD - GAP - nameHeight) / bh);
    if (s > 0) {
      lw = bw * s;
      lh = bh * s;
    }
  }
  const top = (H - (lh ? lh + GAP : 0) - nameHeight) / 2;
  if (logo && lh) {
    const [sx, sy, sw, sh] = logo.bounds;
    g.imageSmoothingQuality = "high";
    g.drawImage(logo.image, sx, sy, sw, sh, (W - lw) / 2, top, lw, lh);
  }

  g.fillStyle = sign.ink;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.fillText(name, W / 2, top + (lh ? lh + GAP : 0) + ascent);
}

const textures = new Map<string, CanvasTexture>();

/**
 * One texture per sign and size, shared by every face that uses it. It starts as the
 * bare panel colour and is painted once the logo and the font have loaded.
 */
function signTexture(sign: LogoSign, name: string, w: number, h: number): CanvasTexture {
  const key = `${sign.logo}|${name}|${w.toFixed(2)}x${h.toFixed(2)}`;
  const cached = textures.get(key);
  if (cached) return cached;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * PX);
  canvas.height = Math.round(h * PX);
  const g = canvas.getContext("2d");
  if (g) {
    g.fillStyle = sign.background;
    g.fillRect(0, 0, canvas.width, canvas.height);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  textures.set(key, texture);

  const font = document.fonts.load(`700 ${TEXT}px ${displayFont()}`, name).catch(() => undefined);
  void Promise.all([loadLogo(sign.logo), font]).then(([logo]) => {
    paint(canvas, sign, name, logo);
    texture.needsUpdate = true;
  });
  return texture;
}

const logos = new Map<string, CanvasTexture>();

/**
 * A logo cropped to its visible content and centred on a square canvas, for mapping onto a
 * disc. `fill` goes underneath, so the logo's soft edge blends into it rather than into black.
 */
export function logoTexture(src: string, fill: string, size = 512): CanvasTexture {
  const key = `${src}|${fill}|${size}`;
  const cached = logos.get(key);
  if (cached) return cached;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d");
  if (g) {
    g.fillStyle = fill;
    g.fillRect(0, 0, size, size);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  logos.set(key, texture);

  void loadLogo(src).then((logo) => {
    if (!g || !logo) return;
    drawCentred(g, logo, size);
    texture.needsUpdate = true;
  });
  return texture;
}

/**
 * Where a logo is white (its lettering and mark), as warm light on black with a soft bloom
 * around it, laid out exactly like `logoTexture`. Used as an emissive map, so at night only
 * the white parts of the logo give off light.
 */
export function logoGlowTexture(src: string, size = 512): CanvasTexture {
  const key = `${src}|glow|${size}`;
  const cached = logos.get(key);
  if (cached) return cached;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d");
  if (g) {
    g.fillStyle = "#000000";
    g.fillRect(0, 0, size, size);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  logos.set(key, texture);

  void loadLogo(src).then((logo) => {
    if (!g || !logo) return;
    // Keep only the near-white pixels, as warm white with their whiteness for alpha.
    const mask = document.createElement("canvas");
    mask.width = mask.height = size;
    const m = mask.getContext("2d", { willReadFrequently: true });
    if (!m) return;
    drawCentred(m, logo, size);
    const pixels = m.getImageData(0, 0, size, size);
    const d = pixels.data;
    for (let i = 0; i < d.length; i += 4) {
      const white = Math.min(1, Math.max(0, (Math.min(d[i], d[i + 1], d[i + 2]) - 110) / 120)) * (d[i + 3] / 255);
      d[i] = 255;
      d[i + 1] = 244;
      d[i + 2] = 224;
      d[i + 3] = Math.round(white * 255);
    }
    m.putImageData(pixels, 0, 0);
    // The lettering, with blurred warm copies underneath for light bleeding past its edges.
    g.shadowColor = "rgba(255, 206, 160, 0.85)";
    g.shadowBlur = size * 0.026;
    g.drawImage(mask, 0, 0);
    g.drawImage(mask, 0, 0);
    texture.needsUpdate = true;
  });
  return texture;
}

/** The printed face of a sign, facing south (+z) unless turned. Self-lit, so it reads at night. */
export function SignPanel({
  sign,
  name,
  width,
  height,
  position,
  rotationY = 0,
}: {
  sign: LogoSign;
  name: string;
  width: number;
  height: number;
  position: Vec3;
  rotationY?: number;
}) {
  const texture = useMemo(() => signTexture(sign, name, width, height), [sign, name, width, height]);
  return (
    <mesh position={position} rotation-y={rotationY}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

/** A boxed sign across the top floor of a tower's south and east faces. */
export function TowerSignage({ tower, sign, name }: { tower: BlockSpec; sign: LogoSign; name: string }) {
  const [bottom, top] = signBand(tower);
  const h = top - bottom;
  const y = (bottom + top) / 2;
  const southW = tower.w - 2 * MARGIN;
  const eastW = tower.d - 2 * MARGIN;
  const [sx, sz] = toWorld(tower.gx + tower.w / 2, tower.gy + tower.d + DEPTH);
  const [ex, ez] = toWorld(tower.gx + tower.w + DEPTH, tower.gy + tower.d / 2);

  return (
    <>
      <Block gx={tower.gx + MARGIN} gy={tower.gy + tower.d} w={southW} d={DEPTH} h={h} z0={bottom} color={FRAME} />
      <SignPanel sign={sign} name={name} width={southW - 2 * BORDER} height={h - 2 * BORDER} position={[sx, y, sz + 0.005]} />
      <Block gx={tower.gx + tower.w} gy={tower.gy + MARGIN} w={DEPTH} d={eastW} h={h} z0={bottom} color={FRAME} />
      <SignPanel
        sign={sign}
        name={name}
        width={eastW - 2 * BORDER}
        height={h - 2 * BORDER}
        position={[ex + 0.005, y, ez]}
        rotationY={Math.PI / 2}
      />
    </>
  );
}
