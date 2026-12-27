"use client";

import { useMemo } from "react";
import { CanvasTexture, Color, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, type Material } from "three";
import { rng } from "@/lib/random";
import { useCityStore } from "@/store/useCityStore";
import { drawOrder } from "./city";
import { bake, type At, type Kit, type Paint } from "./kit";
import { palettes, type Palette } from "./palette";
import type { Surface } from "./specs";
import { surfaceMaterial } from "./surfaces";

/**
 * Far coast across the sea: low land with a skyline and hills behind, softened by the fog.
 * Angles use the camera's azimuth convention (0 = south, π/2 = east, π = north,
 * 3π/2 = west). The camera never looks south-east, so nothing is placed there.
 */

/** Stretches of far coast, as arcs. `peak` is the tallest building near the arc's middle. */
const coasts = [
  { from: 1.95, to: 2.7, radius: 165, peak: 9 },
  { from: 2.9, to: 3.3, radius: 185, peak: 14 },
  // Gap from 3.3 to 3.9: the dusk sun sets into open sea there.
  { from: 3.9, to: 4.85, radius: 175, peak: 11 },
  { from: 5.3, to: 6.05, radius: 170, peak: 6 },
];

/** Hill range behind the coast, with the same gap for the sun. */
const ranges = [
  { from: 2.3, to: 3.24, radius: 262 },
  { from: 3.96, to: 5.55, radius: 278 },
];

const SEA_Y = -0.95;
/** Windows across and up one repeat of the skyline texture; its last column is blank wall. */
const CELLS = 16;
const BAY = 0.85;
const STOREY = 0.8;

/** A point on a circle around the city, in the kit's axes: east, south, up. */
const polar = (theta: number, r: number, z: number): At => [r * Math.sin(theta), r * Math.cos(theta), z];
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Rises from nothing at both ends of an arc, so land runs out into the water. */
const taper = (t: number, w: number) => smooth(0, w, t) * smooth(1, 1 - w, t);
/** Rolling ups and downs with no visible repeat, about 0..1. */
const swell = (x: number) => 0.5 + 0.24 * Math.sin(x) + 0.16 * Math.sin(x * 2.17 + 1.3) + 0.1 * Math.sin(x * 4.83 + 4.1);
/** The same with sharp crests, as erosion leaves them. */
const crest = (x: number) => 1 - Math.abs(2 * swell(x) - 1);
const grey = (f: number): Paint => [f, f, f];

function land(k: Kit) {
  for (const c of coasts) {
    const steps = Math.ceil((c.to - c.from) * 90);
    k.sheet(
      "sand",
      (_, v) => (v > 0.8 ? grey(1.18) : grey(0.86)),
      (u, v) => {
        // Seen from the city, west is on the left when looking north: the arc runs backwards.
        const theta = c.to - (c.to - c.from) * u;
        const t = 1 - u;
        const shore = c.radius - 7 + 5 * swell(theta * 38) + 14 * (1 - taper(t, 0.12));
        const depth = 1 - v;
        const height = 0.9 * smooth(0, 0.22, depth) + 1.5 * depth * swell(theta * 21 + depth * 3);
        return polar(theta, shore + 46 * depth, SEA_Y - 0.35 + height * taper(t, 0.1));
      },
      steps,
      7,
    );
  }
}

function hills(k: Kit) {
  for (const r of ranges) {
    const steps = Math.ceil((r.to - r.from) * 110);
    const height = (theta: number, s: number) => {
      const spurs = crest(theta * 27 + s * 2.4) * 0.3 + swell(theta * 63 - s * 4) * 0.12;
      const ridge = 0.45 + 0.75 * swell(theta * 9.5 + 2);
      return ridge * (0.7 + spurs) * Math.sin(Math.min(1, s * 1.35) * Math.PI * 0.5);
    };
    k.sheet(
      "rock",
      (u, v) => grey(0.72 + 0.44 * crest((r.to - (r.to - r.from) * u) * 27 + (1 - v) * 2.4)),
      (u, v) => {
        const theta = r.to - (r.to - r.from) * u;
        const s = 1 - v;
        return polar(theta, r.radius + 58 * s, SEA_Y - 0.5 + 23 * height(theta, s) * taper(1 - u, 0.22));
      },
      steps,
      9,
    );
  }
}

/** A block with window rows on its four sides, standing on `z` in the current frame. */
function block(k: Kit, wall: Paint, w: number, d: number, h: number, z: number, x = 0, y = 0) {
  // Start on a random window, so neighbours don't light up alike.
  const [col, row] = [Math.floor(k.random() * 8), Math.floor(k.random() * CELLS)];
  const [x0, x1, y0, y1, top] = [x - w / 2, x + w / 2, y - d / 2, y + d / 2, z + h];
  const side = (a: [number, number], b: [number, number], length: number) => {
    const cells = Math.max(1, Math.round(length / BAY));
    const rows = Math.max(1, Math.round(h / STOREY));
    k.quad("matte", wall, [[...a, top], [...b, top], [...b, z], [...a, z]], [col / CELLS, row / CELLS, (col + cells) / CELLS, (row + rows) / CELLS]);
  };
  side([x0, y1], [x1, y1], w);
  side([x1, y1], [x1, y0], d);
  side([x0, y0], [x0, y1], d);
  k.quad("paint", wall, [[x0, y0, top], [x1, y0, top], [x1, y1, top], [x0, y1, top]]);
}

/** A tower or a low block, with setbacks and rooftop clutter. */
function building(k: Kit, w: number, d: number, h: number) {
  const f = k.between(0.8, 1.25);
  const wall: Paint = [f * k.between(0.96, 1.06), f, f * k.between(0.92, 1.04)];
  const stepped = h > 7 && k.random() < 0.55;
  const low = stepped ? h * k.between(0.55, 0.8) : h;
  block(k, wall, w, d, low, 0);
  if (stepped) block(k, wall, w * 0.68, d * 0.7, h - low, low);
  const roof = stepped ? 0.6 : 1;
  k.box("paint", grey(f * 0.86), [-w * 0.16 * roof, -d * 0.2, h], [w * 0.34 * roof, d * 0.36, 0.55], 0);
  if (h > 8 && k.random() < 0.6) k.cyl("paint", grey(0.7), [w * 0.1, 0, h + 0.5], 0.09, k.between(1.6, 3), { top: 0.03, sides: 4 });
}

/** A quay crane reaching out over the water. */
function crane(k: Kit) {
  const steel = grey(0.95);
  for (const x of [-1, 1]) for (const y of [-1.2, 1.2]) k.box("paint", steel, [x - 0.13, y - 0.13, 0], [0.26, 0.26, 6.4], 0);
  for (const y of [-1.2, 1.2]) k.box("paint", steel, [-1, y - 0.12, 3.4], [2, 0.24, 0.24], 0);
  k.box("paint", steel, [-0.3, -3.4, 6.2], [0.6, 11, 0.42], 0);
  for (const x of [-0.5, 0.5]) k.tube("paint", steel, [[x, -1.2, 6.4], [0, 0.2, 10], [x, 1.2, 6.4]], 0.13, 4);
  k.tube("paint", steel, [[0, 0.2, 10], [0, 7.2, 6.6]], 0.07, 3);
  k.tube("paint", steel, [[0, 0.2, 10], [0, -3.2, 6.6]], 0.07, 3);
  k.box("paint", grey(0.7), [-0.6, -3, 6.6], [1.2, 1.8, 0.9], 0);
}

/** A mosque: a dome on a prayer hall between two minarets. */
function mosque(k: Kit) {
  const white = grey(1.35);
  block(k, white, 6, 4.5, 2.6, 0);
  k.lathe("paint", white, [0, 0, 2.6], [[1.7, 0], [1.7, 0.5], [2, 0.9], [2.05, 1.5], [1.7, 2.5], [0.9, 3.3], [0.15, 3.8], [0, 4.4]], 14);
  for (const x of [-3.6, 3.6]) k.lathe("paint", white, [x, 1.6, 0], [[0.42, 0], [0.34, 5.4], [0.56, 5.6], [0.56, 5.9], [0.28, 6], [0.26, 7.4], [0, 8.8]], 8);
}

function skyline(k: Kit) {
  for (const [i, c] of coasts.entries()) {
    const spot = (theta: number, r: number, draw: () => void) => k.place(polar(theta, r, SEA_Y + 0.75), theta + Math.PI, draw);
    const length = c.to - c.from;
    // Tallest near the middle of the arc, lower towards its ends; a second row stands behind.
    for (const row of [0, 1]) {
      let theta = c.from + length * 0.1;
      while (theta < c.to - length * 0.1) {
        const arch = Math.sin(((theta - c.from) / length) * Math.PI);
        const w = k.between(2.4, 5.8);
        const h = 1.6 + (c.peak * arch + 2) * k.between(0.35, 1) * (row ? 1.15 : 0.9);
        if (k.random() < 0.88) spot(theta, c.radius + 3 + row * 11 + k.between(0, 6), () => building(k, w, k.between(2.8, 5.5), h));
        theta += (w + k.between(0.3, 2.6)) / c.radius;
      }
    }
    // Street lights along the shore road.
    for (let theta = c.from + length * 0.1; theta < c.to - length * 0.1; theta += 4.4 / c.radius) {
      spot(theta, c.radius - 1, () => k.quad("glow", k.vary("#ffc98a", 0.3), [[-0.17, 0, 1.25], [0.17, 0, 1.25], [0.17, 0, 0.95], [-0.17, 0, 0.95]]));
    }
    if (i === 0) for (let j = 0; j < 5; j++) spot(c.from + 0.11 + j * 0.052, c.radius - 3, () => crane(k));
    if (i === 2) spot(c.from + 0.2, c.radius - 1.5, () => mosque(k));
  }
}

/** Walls with a window in every cell, and the same windows lit at random for the night. */
function windowTextures() {
  const rand = rng(11);
  const size = 256;
  const cell = size / CELLS;
  const [day, night] = [0, 1].map(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    return canvas;
  });
  const [wall, light] = [day, night].map((c) => c.getContext("2d")!);
  wall.fillStyle = "#ffffff";
  wall.fillRect(0, 0, size, size);
  light.fillStyle = "#000000";
  light.fillRect(0, 0, size, size);
  for (let y = 0; y < CELLS; y++) {
    for (let x = 0; x < CELLS - 1; x++) {
      const box = [x * cell + 3, y * cell + 4, cell - 6, cell - 7] as const;
      wall.fillStyle = ["#51606f", "#5f6d7a", "#46525f"][Math.floor(rand() * 3)];
      wall.fillRect(...box);
      if (rand() > 0.4) continue;
      light.fillStyle = ["#ffcf8f", "#ffe2b8", "#ffb768", "#dfe8ff"][Math.floor(rand() * 4)];
      light.fillRect(...box);
    }
  }
  return [day, night].map((canvas) => {
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.anisotropy = 4;
    return texture;
  });
}

/** Hills seen through miles of air: they fade into the haze, most of all near the water. */
function hillMaterial(p: Palette) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, color: p.farHills, fog: false });
  const haze = { value: new Color(p.haze) };
  m.onBeforeCompile = (shader) => {
    shader.uniforms.haze = haze;
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying float vHeight;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvHeight = position.y;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vHeight;\nuniform vec3 haze;")
      .replace("#include <colorspace_fragment>", "gl_FragColor.rgb = mix(gl_FragColor.rgb, haze, mix(0.94, 0.7, smoothstep(0.0, 15.0, vHeight)));\n#include <colorspace_fragment>");
  };
  m.customProgramCacheKey = () => "hills";
  return m;
}

const made = new Map<Palette, Partial<Record<Surface, Material>>>();

/** The coast's own materials for a theme, made once: far-off colours come from the palette. */
function coastMaterials(p: Palette) {
  let set = made.get(p);
  if (!set) {
    const [map, emissiveMap] = windowTextures();
    const plain = (color: string) => new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, color });
    set = {
      sand: plain(p.farLand),
      rock: hillMaterial(p),
      paint: plain(p.farCity),
      matte: new MeshStandardMaterial({ vertexColors: true, roughness: 0.8, color: p.farCity, map, emissiveMap, emissive: "#ffffff", emissiveIntensity: p.night ? 1.1 : 0 }),
    };
    made.set(p, set);
  }
  return set;
}

export function Horizon() {
  const p = palettes[useCityStore((s) => s.theme)];
  // Seeded, so it is the same on every visit.
  const parts = useMemo(() => bake((k) => [land, hills, skyline].forEach((draw) => draw(k))), []);
  const materials = coastMaterials(p);
  return parts.map(({ surface, geometry }) => (
    <mesh key={surface} geometry={geometry} material={materials[surface] ?? surfaceMaterial(surface)} visible={surface !== "glow" || p.night} frustumCulled={false} renderOrder={drawOrder("horizon")} />
  ));
}
