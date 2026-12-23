"use client";

import { useLayoutEffect, useRef } from "react";
import { BufferGeometry, ConeGeometry, InstancedMesh, Matrix4, Object3D } from "three";
import { useCityStore } from "@/store/useCityStore";
import { palettes } from "./palette";
import { flatMaterial, unitBox } from "./primitives";

/**
 * Far coast across the sea: low land, skyline blocks and hills, left plain and
 * softened by the fog. Angles use the camera's azimuth convention
 * (0 = south, π/2 = east, π = north, 3π/2 = west). The camera never looks
 * south-east, so nothing is placed there.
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
  { from: 2.35, to: 3.2, radius: 270 },
  { from: 4.0, to: 5.5, radius: 285 },
];

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SEA_Y = -0.95;
const hillGeometry = new ConeGeometry(1, 1, 5).translate(0, 0.5, 0);

function build() {
  const rand = rng(7);
  const o = new Object3D();
  const land: Matrix4[] = [];
  const buildings: Matrix4[] = [];
  const hills: Matrix4[] = [];

  const place = (theta: number, r: number, y: number, sx: number, sy: number, sz: number, out: Matrix4[], spin = 0) => {
    o.position.set(r * Math.sin(theta), y, r * Math.cos(theta));
    o.rotation.set(0, theta + spin, 0);
    o.scale.set(sx, sy, sz);
    o.updateMatrix();
    out.push(o.matrix.clone());
  };

  for (const c of coasts) {
    // Land band, in short straight pieces that follow the arc.
    const pieces = Math.ceil(((c.to - c.from) * c.radius) / 12);
    const step = (c.to - c.from) / pieces;
    for (let i = 0; i < pieces; i++) {
      const theta = c.from + step * (i + 0.5);
      place(theta, c.radius + 6, SEA_Y + 0.6, step * c.radius + 1, 1.2, 22, land);
    }
    // Buildings: tallest near the middle of the arc, lower towards its ends.
    let theta = c.from + 0.02;
    while (theta < c.to - 0.02) {
      const t = (theta - c.from) / (c.to - c.from);
      const swell = Math.sin(t * Math.PI);
      const w = 2.5 + rand() * 3.5;
      const h = 1.5 + (c.peak * swell + 2) * (0.35 + rand() * 0.65);
      const r = c.radius + rand() * 10;
      place(theta, r, SEA_Y + 1.2 + h / 2, w, h, 3 + rand() * 4, buildings);
      theta += (w + 0.6 + rand() * 2.5) / c.radius;
    }
  }

  for (const range of ranges) {
    let theta = range.from;
    while (theta < range.to) {
      const t = (theta - range.from) / (range.to - range.from);
      const h = (14 + rand() * 22) * (0.45 + 0.55 * Math.sin(t * Math.PI));
      const base = h * (1.6 + rand() * 0.8);
      place(theta, range.radius + rand() * 30, SEA_Y, base, h, base * 0.8, hills, rand() * Math.PI);
      theta += (base * 0.7) / range.radius;
    }
  }

  return { land, buildings, hills };
}

/** Seeded, so it is the same on every visit; built once per page load. */
const horizon = build();

function Instances({ matrices, geometry, color }: { matrices: Matrix4[]; geometry: BufferGeometry; color: string }) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [matrices]);
  return (
    <instancedMesh ref={ref} args={[geometry, undefined, matrices.length]} material={flatMaterial(color)} frustumCulled={false} />
  );
}

export function Horizon() {
  const theme = useCityStore((s) => s.theme);
  const p = palettes[theme];
  const { land, buildings, hills } = horizon;
  return (
    <group>
      <Instances matrices={hills} geometry={hillGeometry} color={p.farHills} />
      <Instances matrices={land} geometry={unitBox} color={p.farLand} />
      <Instances matrices={buildings} geometry={unitBox} color={p.farCity} />
    </group>
  );
}
