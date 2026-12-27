import { DataTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from "three";
import { rng } from "@/lib/random";
import type { UvRect } from "./kit";

/*
 * Cut-out foliage: sprays of leaves, a palm frond, grass blades. Trees are built from many
 * small cards that carry one of these (see `build/plants.ts`).
 */

const SIZE = 1024;
type G = CanvasRenderingContext2D;

/** Places in the atlas, in pixels: x, y, width, height. */
const tiles = {
  /** A leafy spray, for trees and hedges. */
  spray: [0, 0, 512, 512],
  /** The same with pink bracts: bougainvillea. */
  bloom: [512, 0, 512, 512],
  /** A palm frond, its tip at the bottom. */
  frond: [0, 512, 256, 512],
  /** Grass blades growing up from the bottom edge. */
  blades: [256, 512, 256, 256],
  /** A tight clump of small flowers. */
  flowers: [256, 768, 256, 256],
} as const;

export type LeafTile = keyof typeof tiles;

function leaf(g: G, x: number, y: number, angle: number, length: number, width: number, color: string) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(length * 0.45, -width, length, 0);
  g.quadraticCurveTo(length * 0.45, width, 0, 0);
  g.fill();
  g.strokeStyle = "rgba(255,255,220,0.22)";
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(length * 0.9, 0);
  g.stroke();
  g.restore();
}

function spray(g: G, seed: number, blooms: boolean) {
  const rand = rng(seed);
  const greens = ["#4f7d3a", "#5f9145", "#6fa24d", "#456f35", "#86b35a"];
  const pinks = ["#d63384", "#e05297", "#c2256f", "#ea6fae"];
  // Twigs fan out from the middle; leaves sit in pairs along them.
  for (let t = 0; t < 13; t++) {
    const angle = (t / 13) * Math.PI * 2 + rand() * 0.4;
    const reach = 150 + rand() * 80;
    g.strokeStyle = "#5a4a30";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(256, 256);
    g.lineTo(256 + Math.cos(angle) * reach, 256 + Math.sin(angle) * reach);
    g.stroke();
    for (let i = 1; i <= 7; i++) {
      const d = (reach * i) / 7;
      for (const side of [-1, 1]) {
        const pink = blooms && rand() < 0.55;
        const color = pink ? pinks[Math.floor(rand() * pinks.length)] : greens[Math.floor(rand() * greens.length)];
        const length = (pink ? 34 : 46) + rand() * 18;
        leaf(g, 256 + Math.cos(angle) * d, 256 + Math.sin(angle) * d, angle + side * (0.5 + rand() * 0.6), Math.min(length, 250 - d + 20), pink ? 17 : 13, color);
      }
    }
  }
}

function frond(g: G) {
  const rand = rng(8);
  const greens = ["#5d8f3e", "#4c7c35", "#6fa048", "#83ad54"];
  for (let i = 0; i < 46; i++) {
    const t = i / 45;
    const length = 122 * Math.sin(Math.PI * (0.16 + t * 0.8)) ** 0.7;
    for (const side of [-1, 1]) {
      const lean = Math.PI / 2 - side * (Math.PI / 2 - (0.34 + t * 0.5) - rand() * 0.08);
      leaf(g, 128, 8 + t * 480, lean, length, 7.5, greens[Math.floor(rand() * greens.length)]);
    }
  }
  g.strokeStyle = "#a9a55a";
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(128, 0);
  g.lineTo(128, 500);
  g.stroke();
}

function blades(g: G) {
  const rand = rng(21);
  const greens = ["#5f8a3a", "#76a046", "#8fae55", "#4f7a34", "#a3ad5c"];
  for (let i = 0; i < 46; i++) {
    const x = 14 + rand() * 228;
    leaf(g, x, 262, -Math.PI / 2 + (x - 128) * 0.0032 + (rand() - 0.5) * 0.35, 110 + rand() * 130, 6.5, greens[Math.floor(rand() * greens.length)]);
  }
}

function flowers(g: G) {
  const rand = rng(33);
  for (let i = 0; i < 60; i++) leaf(g, 30 + rand() * 196, 50 + rand() * 200, rand() * 6.3, 40, 11, ["#4f7d3a", "#5f9145"][i % 2]);
  for (let i = 0; i < 26; i++) {
    const [x, y] = [28 + rand() * 200, 24 + rand() * 170];
    // Petals stay pale, so the card's own colour decides the flower's.
    for (let p = 0; p < 5; p++) leaf(g, x, y, (p / 5) * Math.PI * 2, 19, 11, "#ffffff");
    g.fillStyle = "#ffd166";
    g.beginPath();
    g.arc(x, y, 5, 0, Math.PI * 2);
    g.fill();
  }
}

let texture: DataTexture | null = null;

export function leafTexture(): DataTexture {
  if (texture) return texture;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  const paint: Record<LeafTile, (g: G) => void> = { spray: (c) => spray(c, 3, false), bloom: (c) => spray(c, 4, true), frond, blades, flowers };
  let pixels: Uint8ClampedArray = new Uint8ClampedArray(SIZE * SIZE * 4);
  if (g) {
    for (const name of Object.keys(tiles) as LeafTile[]) {
      const [x, y, w, h] = tiles[name];
      g.save();
      g.beginPath();
      g.rect(x + 2, y + 2, w - 4, h - 4);
      g.clip();
      g.translate(x, y);
      paint[name](g);
      g.restore();
    }
    pixels = g.getImageData(0, 0, SIZE, SIZE).data;
    // Give see-through pixels a leaf colour, or smaller mipmaps would get dark outlines.
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] > 40) continue;
      pixels[i] = 92;
      pixels[i + 1] = 132;
      pixels[i + 2] = 62;
    }
  }
  texture = new DataTexture(new Uint8Array(pixels.buffer), SIZE, SIZE);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** Where a tile sits in the atlas. */
export function leafRect(name: LeafTile): UvRect {
  const [x, y, w, h] = tiles[name];
  return [x / SIZE, y / SIZE, (x + w) / SIZE, (y + h) / SIZE];
}
