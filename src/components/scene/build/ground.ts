import { IcosahedronGeometry, Vector3 } from "three";
import { rng } from "@/lib/random";
import { GRID, type Vec2 } from "@/lib/world";
import type { At, Kit, Paint } from "../kit";
import type { Surface } from "../specs";

/* The land: plots, roads with raised pavements, the beach, the boardwalk and the sea wall. */

/** Height of the pavements and of the plots behind them. Roads lie slightly lower. */
export const PAVEMENT = 0.08;
const PLOT = 0.05;
const ROAD = 0.02;
/** Width of the pavement along each side of a road. */
const WALK = 0.5;
const SEA = -0.95;

/** A flat rectangle lying on the ground: its north-west corner and size in grid units. */
export function pad(k: Kit, surface: Surface, color: Paint, [gx, gy]: Vec2, [w, d]: Vec2, z: number) {
  k.quad(surface, color, [[gx, gy, z], [gx + w, gy, z], [gx + w, gy + d, z], [gx, gy + d, z]]);
}

/* ---------------- Roads ---------------- */

/** Stretches of road: [north-west corner, size]. The north–south road gives way at the junctions. */
const roads: [Vec2, Vec2][] = [
  [[0, 14], [36, 2]],
  [[0, 28], [36, 2]],
  [[16, 0], [2, 14]],
  [[16, 16], [2, 12]],
];

/** Pavement strips: [north-west corner, size, side the road is on]. */
const walks: [Vec2, Vec2, "n" | "s" | "e" | "w"][] = [
  [[0, 14 - WALK], [16, WALK], "s"],
  [[18, 14 - WALK], [18, WALK], "s"],
  [[0, 16], [16, WALK], "n"],
  [[18, 16], [18, WALK], "n"],
  [[0, 28 - WALK], [16, WALK], "s"],
  [[18, 28 - WALK], [18, WALK], "s"],
  [[0, 30], [16, WALK], "n"],
  [[18, 30], [18, WALK], "n"],
  [[16 - WALK, 0], [WALK, 14 - WALK], "e"],
  [[18, 0], [WALK, 14 - WALK], "w"],
  [[16 - WALK, 16 + WALK], [WALK, 12 - 2 * WALK], "e"],
  [[18, 16 + WALK], [WALK, 12 - 2 * WALK], "w"],
];

function pavements(k: Kit) {
  const kerbs = ["#e8c04a", "#33363d"];
  for (const [[gx, gy], [w, d], road] of walks) {
    k.box("slabs", "#cfc4b2", [gx, gy, 0], [w, d, PAVEMENT], 0);
    // Kerb stones, painted in turns.
    const along = road === "n" || road === "s";
    const length = along ? w : d;
    const n = Math.round(length / 0.5);
    for (let i = 0; i < n; i++) {
      const [at, step] = [(i * length) / n, length / n];
      const color = k.vary(kerbs[i % 2], 0.14);
      if (along) k.box("concrete", color, [gx + at, road === "s" ? gy + d - 0.1 : gy, 0], [step - 0.012, 0.1, PAVEMENT + 0.035], 0);
      else k.box("concrete", color, [road === "e" ? gx + w - 0.1 : gx, gy + at, 0], [0.1, step - 0.012, PAVEMENT + 0.035], 0);
    }
  }
}

function roadMarkings(k: Kit) {
  const z = ROAD + 0.004;
  const white = "#d8d3c6";
  const line = (gx: number, gy: number, w: number, d: number) => pad(k, "asphalt", k.vary(white, 0.1), [gx, gy], [w, d], z);
  // Dashes along the middle, stopping short of the junctions.
  for (const gy of [15, 29]) for (let gx = 0.5; gx < GRID - 0.6; gx += 1.7) if (gx + 0.8 < 14.4 || gx > 19.6) line(gx, gy - 0.045, 0.85, 0.09);
  for (let gy = 0.5; gy < 27; gy += 1.7) if (gy + 0.8 < 12.4 || (gy > 17.6 && gy + 0.8 < 26.4)) line(17 - 0.045, gy, 0.09, 0.85);
  // Zebra crossings on the arms of both junctions.
  for (const [a, b] of [[14, 16], [28, 30]]) {
    for (const [from, to] of [[15.55, 14.65], [18.45, 19.35]]) for (let gy = a + 0.14; gy < b - 0.1; gy += 0.31) line(Math.min(from, to), gy, 0.9, 0.17);
    for (const from of a === 14 ? [12.65, 16.45] : [26.65]) for (let gx = 16.14; gx < 17.9; gx += 0.31) line(gx, from, 0.17, 0.9);
  }
}

function roadSurface(k: Kit) {
  for (const [at, size] of roads) pad(k, "asphalt", "#5b5d63", at, size, ROAD);
  // Repairs: patches of newer, darker tar, and the odd manhole.
  for (const [gx, gy, w, d] of [[4.2, 14.2, 1.7, 0.7], [11.6, 15.1, 0.9, 0.8], [22.5, 14.9, 2.2, 0.6], [31.2, 14.1, 1.2, 0.9], [2.4, 28.9, 1.4, 0.8], [13.2, 28.1, 2.0, 0.6], [26.4, 28.2, 1.1, 1.0], [32.7, 29.0, 1.8, 0.7], [16.2, 4.6, 0.7, 1.6], [17.0, 20.4, 0.8, 1.3], [16.1, 23.9, 0.6, 0.9]]) {
    pad(k, "asphalt", "#404248", [gx, gy], [w, d], ROAD + 0.002);
  }
  for (const [gx, gy] of [[7.6, 14.55], [28.6, 15.5], [16.5, 9.3], [21.4, 28.55], [9.3, 29.6]] as const) {
    k.cyl("metal", "#5f6165", [gx, gy, ROAD], 0.19, 0.012, { sides: 16 });
    for (let i = -2; i <= 2; i++) k.box("metal", "#7a7c80", [gx - 0.12, gy + i * 0.055 - 0.01, ROAD + 0.012], [0.24, 0.02, 0.006], 0);
  }
}

/* ---------------- Beach ---------------- */

/** The beach's north edge, along the pavement, and its east edge, along the post office plot. */
const BEACH_NORTH = 30 + WALK;
const BEACH_EAST = 23;

/**
 * Height of the sand. It rolls a little, then falls away towards the sea on the south and the
 * west; the waterline is near gy 39.9 and gx -1. `Sea` in Environment.tsx puts its foam there.
 */
export function sandHeight(gx: number, gy: number): number {
  const roll = 0.03 * Math.sin(gx * 1.1 + gy * 0.6) + 0.024 * Math.sin(gx * 2.3 - gy * 1.7) + 0.012 * Math.sin(gx * 5.1 + gy * 4.3);
  const south = Math.max(0, (gy - 33 + 0.22 * Math.sin(gx * 0.62 + 1) + 0.12 * Math.sin(gx * 1.7)) / 7.4);
  const west = Math.max(0, (0.9 - gx) / 2.1);
  const east = gy > GRID ? Math.max(0, (gx - BEACH_EAST + 0.4) / 1.5) : 0;
  return PLOT + 0.03 + roll * Math.max(0, 1 - south) - 1.12 * south ** 1.7 - 1.15 * west ** 1.6 - 0.9 * east ** 1.4;
}

function beach(k: Kit) {
  const [west, east, north, south] = [-1.5, BEACH_EAST + 1.2, BEACH_NORTH - 0.05, 41];
  const point = (u: number, v: number): At => {
    const gx = west + (east - west) * u;
    const gy = north + (south - north) * v;
    // The strip over the island proper stops at the post office plot.
    return [gy < GRID ? Math.min(gx, BEACH_EAST) : gx, gy, sandHeight(gx, gy)];
  };
  k.sheet(
    "sand",
    (u, v) => {
      const z = point(u, v)[2];
      // Damp and darker where the waves reach.
      const wet = Math.min(1, Math.max(0, (-0.42 - z) / 0.34));
      return [0.96 * (1 - 0.58 * wet), 0.75 * (1 - 0.54 * wet), 0.47 * (1 - 0.44 * wet)];
    },
    point,
    76,
    38,
  );
}

/** A timber walkway from the end of the road down over the sand and out above the water. */
function boardwalk(k: Kit) {
  const [west, east, north, south] = [16.15, 17.85, 30, 42];
  const z = 0.17;
  for (let gy = north; gy < south; gy += 0.2) k.box("wood", k.vary("#b08a62", 0.16), [west - k.between(0, 0.03), gy, z - 0.05], [east - west + k.between(0, 0.05), 0.185, 0.05], 0.008);
  // A ramp up from the road.
  k.box("concrete", "#a9a094", [west, north - 0.16, 0], [east - west, 0.18, 0.1], 0.03);
  const posts = 8;
  for (let i = 0; i <= posts; i++) {
    const gy = north + 0.25 + ((south - north - 0.4) * i) / posts;
    for (const gx of [west + 0.03, east - 0.03]) {
      const foot = Math.min(0, sandHeight(gx, gy)) - 0.3;
      k.cyl("wood", k.vary("#8d6a48"), [gx, gy, foot], 0.055, 0.78 - foot, { sides: 8 });
      k.cyl("paint", "#ece5d6", [gx, gy, 0.72], 0.062, 0.05, { sides: 8 });
      if (i < posts) {
        const next = gy + (south - north - 0.4) / posts;
        for (const h of [0.66, 0.42]) {
          k.tube("fabric", "#cdb78c", Array.from({ length: 6 }, (_, j): At => [gx, gy + ((next - gy) * j) / 5, h - 0.07 * Math.sin((j / 5) * Math.PI)]), 0.017, 5);
        }
      }
    }
  }
}

/* ---------------- Shore ---------------- */

/** Boulders to pick from: lumps with flat, chipped faces. The first three are rough, for use in bulk. */
const boulders = (() => {
  const random = rng(11);
  return [0, 0, 0, 1, 1, 1].map((detail) => {
    const g = new IcosahedronGeometry(1, detail);
    const p = g.attributes.position;
    const dents = Array.from({ length: 7 }, () => ({ way: new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize(), at: 0.62 + random() * 0.25 }));
    const v = new Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      // Cut the ball flat along a few random planes.
      for (const { way, at } of dents) {
        const over = v.dot(way) - at;
        if (over > 0) v.addScaledVector(way, -over);
      }
      p.setXYZ(i, v.x, v.y * 0.8, v.z);
    }
    g.computeVertexNormals();
    return g;
  });
})();

export function boulder(k: Kit, [gx, gy, z]: At, size: number, { rough = false, color = k.vary("#8d8478", 0.2) }: { rough?: boolean; color?: Paint } = {}) {
  const shape = boulders[Math.floor(k.random() * 3) + (rough ? 0 : 3)];
  k.place([gx, gy, z], [k.between(0, 6), k.between(0, 6), k.between(0, 6)], () => k.add("rock", color, shape), size);
}

function seaWall(k: Kit) {
  // The island itself, all but the beach. Its top is covered by the plots and roads.
  const bed = SEA - 1.2;
  k.box("concrete", "#a39884", [0, 0, bed], [GRID, BEACH_NORTH, -bed - 0.005], 0);
  k.box("concrete", "#a39884", [BEACH_EAST, BEACH_NORTH, bed], [GRID - BEACH_EAST, GRID - BEACH_NORTH, -bed - 0.005], 0);
  // A coping stone along the edge, where there is no beach.
  const stone = "#c9bda8";
  const run = (gx: number, gy: number, w: number, d: number) => {
    const along = w > d;
    const n = Math.round((along ? w : d) / 0.9);
    for (let i = 0; i < n; i++) {
      const step = (along ? w : d) / n;
      k.box("concrete", k.vary(stone, 0.08), along ? [gx + i * step, gy, -0.1] : [gx, gy + i * step, -0.1], along ? [step - 0.015, d, 0.3] : [w, step - 0.015, 0.3], 0.02);
    }
  };
  run(0, -0.08, 16, 0.24);
  run(18, -0.08, 18, 0.24);
  run(GRID - 0.16, 0.16, 0.24, 13.8);
  run(GRID - 0.16, 16, 0.24, 12);
  run(GRID - 0.16, 30, 0.24, 6);
  run(-0.08, 0.16, 0.24, 13.8);
  run(-0.08, 16, 0.24, 12);
  run(BEACH_EAST, GRID - 0.16, GRID - BEACH_EAST - 0.16, 0.24);
  run(BEACH_EAST - 0.12, BEACH_NORTH, 0.24, GRID - BEACH_NORTH - 0.16);
  // Boulders tipped along the foot of the wall to break the waves.
  const tip = (from: Vec2, to: Vec2, out: Vec2) => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    for (let s = 0; s < length; s += 0.45) {
      const [gx, gy] = [from[0] + ((to[0] - from[0]) * s) / length, from[1] + ((to[1] - from[1]) * s) / length];
      for (const [far, z] of [[0.12, -0.5], [0.42, -0.82], [0.8, -1.0]]) {
        if (k.random() < 0.14) continue;
        const d = far + k.between(-0.1, 0.14);
        boulder(k, [gx + out[0] * d + k.between(-0.12, 0.12) * out[1], gy + out[1] * d + k.between(-0.12, 0.12) * out[0], z + k.between(-0.08, 0.08)], k.between(0.24, 0.42), { rough: true });
      }
    }
  };
  tip([0, 0], [GRID, 0], [0, -1]);
  tip([GRID, 0], [GRID, GRID], [1, 0]);
  tip([GRID, GRID], [BEACH_EAST + 0.8, GRID], [0, 1]);
  tip([0, BEACH_NORTH - 0.3], [0, 0], [-1, 0]);
  // A groyne at the east end of the beach, and a few rocks where the west end meets the wall.
  for (let gy = 36.1; gy < 39.6; gy += 0.34) {
    for (const d of [0, 0.45]) boulder(k, [BEACH_EAST + 0.45 + d + k.between(-0.12, 0.12), gy + k.between(-0.1, 0.1), -0.35 - (gy - 36) * 0.17 - d * 0.45], k.between(0.28, 0.46));
  }
  for (const [gx, gy, z] of [[-0.25, 30.7, -0.25], [-0.75, 30.9, -0.6], [-0.3, 31.3, -0.35], [-1.2, 30.6, -0.8], [-0.9, 31.7, -0.75]]) boulder(k, [gx, gy, z], k.between(0.28, 0.45));
}

/* ---------------- Plots ---------------- */

function plots(k: Kit) {
  pad(k, "slabs", "#d6c8ae", [0, 0], [16 - WALK, 14 - WALK], PLOT);
  pad(k, "slabs", "#d9ccb4", [18 + WALK, 0], [18 - WALK, 14 - WALK], PLOT);
  pad(k, "earth", "#d9b98c", [0, 16 + WALK], [16 - WALK, 12 - 2 * WALK], PLOT);
  pad(k, "grass", "#ffffff", [18 + WALK, 16 + WALK], [10 - WALK, 12 - 2 * WALK], PLOT);
  pad(k, "concrete", "#b7a98f", [28, 16 + WALK], [8, 12 - 2 * WALK], PLOT);
  pad(k, "pavers", "#d6ab8c", [BEACH_EAST, 30 + WALK], [GRID - BEACH_EAST, 6 - WALK], PLOT);
}

export function ground(k: Kit) {
  seaWall(k);
  plots(k);
  roadSurface(k);
  roadMarkings(k);
  pavements(k);
  beach(k);
  boardwalk(k);
}
