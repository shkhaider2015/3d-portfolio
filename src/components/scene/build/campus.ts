import { campusHall, clockTower, type Vec2 } from "@/lib/world";
import { arc, type At, type Kit } from "../kit";
import { Face, facade, hipRoof } from "./facade";
import { pad } from "./ground";
import { passerBy, person } from "./people";
import { flowerBed, hedge, tree, tuft } from "./plants";
import { bench, sign } from "./props";

/* The campus: the main hall, the clock tower, the lawn with its fountain, and the entrance sign. */

const stone = "#efe6d2";

/** The entrance sign: a stone wall on the lawn's south-east corner, turned to face the camera. */
export const entranceSign = { gx: 26.3, gy: 26.4, turn: Math.PI / 4, w: 2.5, h: 1.9, d: 0.35, base: 0.3 };
/** Height of the roundel on the clock tower's south face, and of the clock on its east face. */
export const DIAL_Z = 6.3;
export const flagPole = { gx: 27.4, gy: 22.4, h: 4.3 };

/** Columns, a pediment and steps in front of the main door. */
function portico(k: Kit) {
  const { gx, gy, d } = campusHall;
  const [cx, front] = [gx + (campusHall.doors?.[0].at ?? 0), gy + d];
  const out = 0.95;
  for (let i = 0; i < 3; i++) k.box("slabs", "#e3d9c4", [cx - 1.45 - (2 - i) * 0.16, front, 0], [2.9 + (2 - i) * 0.32, out + 0.16 + (2 - i) * 0.17, 0.08 * (i + 1)]);
  const floor = 0.24;
  const tall = 2.24;
  for (const x of [-1.2, -0.62, 0.62, 1.2]) {
    k.box("plaster", stone, [cx + x - 0.15, front + out - 0.16, floor], [0.3, 0.3, 0.08]);
    k.lathe("plaster", "#f7f1e2", [cx + x, front + out - 0.01, floor + 0.08], [[0.13, 0], [0.135, 0.04], [0.105, 0.08], [0.112, 0.7], [0.092, tall - 0.24], [0.115, tall - 0.18], [0.14, tall - 0.12]], 14);
    k.box("plaster", stone, [cx + x - 0.16, front + out - 0.17, floor + tall - 0.06], [0.32, 0.32, 0.07]);
  }
  const beam = floor + tall;
  k.box("plaster", stone, [cx - 1.45, front, beam], [2.9, out + 0.2, 0.26]);
  k.box("concrete", "#dccfb4", [cx - 1.55, front, beam + 0.26], [3.1, out + 0.3, 0.07]);
  // Pediment with a small round window, under a tiled gable roof.
  const [half, rise] = [1.5, 0.78];
  k.cutout("plaster", stone, [cx, front + out + 0.02, beam + 0.33], [[-half + 0.08, 0], [half - 0.08, 0], [0, rise - 0.06]], 0.1);
  k.cutout("concrete", "#dccfb4", [cx, front + out + 0.1, beam + 0.33 + 0.28], arc(0, 0, 0.19, 0, Math.PI * 2, 18).slice(1), 0.05);
  k.cutout("matte", "#5d3423", [cx, front + out + 0.12, beam + 0.33 + 0.28], arc(0, 0, 0.13, 0, Math.PI * 2, 18).slice(1), 0.04);
  for (const s of [-1, 1]) {
    const edge = (u: number, v: number): At => [cx + s * (half + 0.14) * v, front + (s > 0 ? 1 - u : u) * (out + 0.36) - 0.02, beam + 0.36 + (rise + 0.06) * (1 - v)];
    k.sheet("clay", "#ffffff", edge, 3, 3);
    k.tube("plaster", stone, [[cx, front + out + 0.28, beam + 0.36 + rise + 0.03], [cx + s * (half + 0.14), front + out + 0.28, beam + 0.33]], 0.05, 5);
  }
  k.tube("matte", "#b5563a", [[cx, front, beam + 0.42 + rise], [cx, front + out + 0.36, beam + 0.42 + rise]], 0.06, 6);
  // A lantern under the porch.
  k.tube("metal", "#6b5a3a", [[cx, front + 0.5, beam], [cx, front + 0.5, beam - 0.22]], 0.012, 4);
  k.ball("glow", "#ffe2a8", [cx, front + 0.5, beam - 0.3], 0.085, 8);
  k.halo([cx, front + 0.5, beam - 0.3], 1.5, "#ffbf73");
  k.pool([cx, front + 0.9], 2.6, "#ffb873");
}

function hall(k: Kit) {
  const b = campusHall;
  facade(k, b, { trim: stone, sash: "#6b3a22", hoods: false, coolers: false, parapet: 0 });
  hipRoof(k, b, b.h + 0.02, 1.5, 0.36);
  // Two dormers on the south slope.
  for (const x of [1.35, 5.15]) {
    const [cx, y, z] = [b.gx + x, b.gy + b.d - 0.35, b.h + 0.42];
    k.box("plaster", stone, [cx - 0.3, y - 0.9, z - 0.35], [0.6, 0.9, 0.72], 0);
    k.box("paint", "#6b3a22", [cx - 0.2, y, z - 0.12], [0.4, 0.03, 0.42], 0);
    k.box("gloss", "#26333f", [cx - 0.16, y + 0.03, z - 0.08], [0.32, 0.008, 0.34], 0);
    for (const s of [-1, 1]) k.sheet("clay", "#ffffff", (u, v) => [cx + s * 0.4 * v, y + 0.12 - (s > 0 ? u : 1 - u) * 1.15, z + 0.62 - 0.26 * v], 2, 2);
  }
  // Chimney-like vents along the ridge.
  for (const x of [2.7, 3.8]) {
    k.box("brick", "#ffffff", [b.gx + x - 0.12, b.gy + 1.7, b.h + 0.8], [0.24, 0.24, 0.72], 0);
    k.box("concrete", stone, [b.gx + x - 0.16, b.gy + 1.66, b.h + 1.52], [0.32, 0.32, 0.05]);
  }
  portico(k);
}

/** A clock face with twelve marks and two hands, on the face it is given. */
function dial(f: Face, u: number, v: number, r: number) {
  const { k } = f;
  f.stud("plaster", "#f5efe0", [u, v, 0], r * 1.16, 0.08, 32);
  f.stud("glow", "#fff3d2", [u, v, 0.075], r, 0.012, 32);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const [s, c] = [Math.sin(a), Math.cos(a)];
    k.tube("matte", "#2a211b", [f.at(u + s * r * 0.8, v + c * r * 0.8, 0.09), f.at(u + s * r * 0.93, v + c * r * 0.93, 0.09)], i % 3 ? 0.012 : 0.022, 4);
  }
  // Ten past ten, as clocks are always drawn.
  for (const [a, length, thick] of [[-0.92, 0.5, 0.026], [1.05, 0.76, 0.018]]) k.tube("matte", "#2a211b", [f.at(u - Math.sin(a) * 0.08, v - Math.cos(a) * 0.08, 0.1), f.at(u + Math.sin(a) * r * length, v + Math.cos(a) * r * length, 0.1)], thick, 5);
}

function tower(k: Kit) {
  const b = clockTower;
  const { gx, gy, w, d, h } = b;
  k.box("concrete", "#a9967a", [gx - 0.12, gy - 0.12, 0], [w + 0.24, d + 0.24, 0.34]);
  k.box("plaster", b.color, [gx, gy, 0], [w, d, h], 0.03);
  for (const [z, out, t] of [[2.35, 0.06, 0.1], [5.25, 0.08, 0.12], [h - 0.14, 0.12, 0.16]]) k.box("concrete", "#dccfb4", [gx - out, gy - out, z], [w + 2 * out, d + 2 * out, t]);
  for (const side of ["s", "e", "n", "w"] as const) {
    const f = new Face(k, b, side);
    for (const u of [0, w - 0.24]) f.box("plaster", "#f7f1e2", [u, 0.34], [0.24, h - 0.5, 0.05]);
    // Louvred belfry openings with round heads.
    const u = w / 2;
    const arch = (r: number): Vec2[] => [[-r, 0], [r, 0], ...arc(0, 1.0, r, 0, Math.PI, 12)];
    const turn = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 }[side];
    k.cutout("concrete", "#dccfb4", f.at(u, 3.35, -0.005), arch(0.38), 0.055, { turn });
    k.cutout("matte", "#2a211b", f.at(u, 3.41, 0.045), arch(0.3), 0.012, { turn });
    for (let i = 0; i < 9; i++) {
      const v = 3.45 + i * 0.13;
      const half = v < 4.41 ? 0.29 : Math.sqrt(Math.max(0, 0.29 ** 2 - (v - 4.41) ** 2));
      f.box("wood", "#8a5a3b", [u - half, v, 0.05], [half * 2, 0.045, 0.045], 0);
    }
    // A slit window below.
    f.glass([u - 0.13, 1.1, 0.012], [0.26, 0.8], side === "s" || side === "e", 1);
    for (const x of [u - 0.19, u + 0.13]) f.box("concrete", "#dccfb4", [x, 1.04], [0.06, 0.92, 0.05], 0);
    for (const v of [1.02, 1.9]) f.box("concrete", "#dccfb4", [u - 0.21, v], [0.42, 0.07, 0.07], 0);
  }
  dial(new Face(k, b, "e"), d / 2, DIAL_Z, 0.5);
  dial(new Face(k, b, "w"), d / 2, DIAL_Z, 0.5);
  // Stone rim for the university's roundel (`Districts.tsx`).
  new Face(k, b, "s").stud("plaster", "#f5efe0", [w / 2, DIAL_Z, 0], 0.58, 0.08, 32);
  hipRoof(k, b, h + 0.04, 1.5, 0.22);
  k.lathe("metal", "#d2a044", [gx + w / 2, gy + d / 2, h + 1.5], [[0.05, 0], [0.03, 0.1], [0.085, 0.18], [0.085, 0.24], [0.02, 0.32], [0.012, 0.62], [0, 0.64]], 10);
  k.pool([gx + w / 2, gy + d + 0.3], 1.6, "#ffc27a");
}

function fountain(k: Kit, gx: number, gy: number) {
  k.lathe("concrete", "#d5c8af", [gx, gy, 0.05], [[0.78, 0], [0.8, 0.04], [0.74, 0.08], [0.74, 0.26], [0.8, 0.3], [0.8, 0.35], [0.66, 0.35], [0.66, 0.1]], 28);
  k.cyl("gloss", "#3f8f9c", [gx, gy, 0.29], 0.665, 0.004, { sides: 28 });
  k.lathe("concrete", "#d5c8af", [gx, gy, 0.05], [[0.15, 0], [0.09, 0.2], [0.07, 0.5], [0.12, 0.58], [0.34, 0.7], [0.36, 0.74], [0.3, 0.73], [0.06, 0.66], [0.05, 0.85], [0.1, 0.92], [0, 0.96]], 16);
  k.cyl("gloss", "#58a9b3", [gx, gy, 0.765], 0.3, 0.004, { sides: 18 });
  // Water arching over and falling in beads.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    k.tube("gloss", "#cfe9ee", [0, 1, 2, 3, 4, 5].map((j): At => [gx + Math.cos(a) * (0.03 + j * 0.105), gy + Math.sin(a) * (0.03 + j * 0.105), 1.0 + Math.sin((j / 5) * 2.4) * 0.16 - (j / 5) ** 2 * 0.82]), [0.012, 0.014, 0.014, 0.013, 0.011, 0.008], 4);
  }
  k.pool([gx, gy], 1.5, "#9fdcff");
}

function entrance(k: Kit) {
  const { gx, gy, turn, w, h, d, base } = entranceSign;
  k.place([gx, gy, 0], turn, () => {
    k.box("brick", "#ffffff", [-w / 2 - 0.15, -d / 2 - 0.17, 0], [w + 0.3, d + 0.35, base]);
    k.box("plaster", "#e8dcc2", [-w / 2, -d / 2, base], [w, d, h]);
    k.box("concrete", "#c9b48f", [-w / 2 - 0.12, -d / 2 - 0.08, base + h], [w + 0.24, d + 0.16, 0.12]);
    k.box("concrete", "#c9b48f", [-w / 2 + 0.06, d / 2, base + 0.06], [w - 0.12, 0.02, h - 0.12], 0);
    for (const x of [-w / 2 - 0.16, w / 2 + 0.16]) {
      k.box("brick", "#ffffff", [x - 0.17, -0.17, 0], [0.34, 0.34, h + base - 0.1], 0);
      k.box("concrete", "#c9b48f", [x - 0.22, -0.22, h + base - 0.1], [0.44, 0.44, 0.09]);
      k.ball("concrete", "#d5c8af", [x, 0, h + base + 0.13], 0.14, 12);
    }
    // Flowers in front, with two small floodlights.
    k.box("brick", "#ffffff", [-w / 2 - 0.15, d / 2 + 0.18, 0], [w + 0.3, 0.52, 0.12], 0);
    k.box("earth", "#8a6a4a", [-w / 2 - 0.1, d / 2 + 0.22, 0.1], [w + 0.2, 0.43, 0.03], 0);
    flowerBed(k, [-w / 2 - 0.05, d / 2 + 0.26, 0.11], [w + 0.1, 0.36], ["#e63946", "#f4a261", "#e9c46a", "#e76f9a", "#f5efe6"]);
    for (const x of [-0.7, 0.7]) {
      k.box("paint", "#2c323c", [x - 0.08, d / 2 + 0.72, 0.05], [0.16, 0.1, 0.09]);
      k.box("glow", "#ffe7bd", [x - 0.06, d / 2 + 0.71, 0.11], [0.12, 0.012, 0.03], 0);
    }
    k.pool([0, d / 2 + 0.45], 1.9, "#ffc98a");
  });
}

function lawn(k: Kit) {
  const middle = campusHall.gx + 3.2;
  // The walk from the road to the steps, opening into a round court with the fountain.
  pad(k, "pavers", "#d9ab88", [middle - 0.7, 24.2], [1.4, 3.3], 0.058);
  k.cyl("pavers", "#d9ab88", [middle, 25.75, 0.03], 1.42, 0.032, { sides: 40 });
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    if (Math.abs(Math.cos(a)) < 0.5) continue; // open towards the walk
    k.box("concrete", "#d5c8af", [middle + Math.cos(a) * 1.46 - 0.08, 25.75 + Math.sin(a) * 1.46 - 0.08, 0.03], [0.16, 0.16, 0.1], 0.02);
  }
  fountain(k, middle, 25.75);
  pad(k, "pavers", "#d9ab88", [middle + 0.7, 23.75], [1.4, 0.7], 0.057);
  hedge(k, [18.62, 16.65, 0.05], [0.32, 10.7, 0.42]);
  hedge(k, [18.95, 27.02, 0.05], [middle - 0.8 - 18.95, 0.32, 0.42]);
  hedge(k, [middle + 0.8, 27.02, 0.05], [1.35, 0.32, 0.42]);
  hedge(k, [18.95, 16.62, 0.05], [8.4, 0.3, 0.42]);
  for (const x of [middle - 2.55, middle + 1.5]) flowerBed(k, [x, 23.45, 0.05], [1.0, 0.35], ["#e76f9a", "#f5efe6", "#8e6cc4"]);
  bench(k, [20.5, 24.7, 0.05], 0);
  bench(k, [20.4, 26.35, 0.05], Math.PI / 2);
  bench(k, [24.55, 26.55, 0.05], -Math.PI / 2);
  tree(k, 19.65, 26.3);
  tree(k, 19.5, 24.4, { scale: 0.85, bloom: 0.35 });
  tree(k, 27.25, 24.6, { scale: 0.9 });
  tree(k, 27.2, 17.6, { scale: 0.95 });
  tree(k, 27.0, 20.3, { scale: 0.85, bloom: 0.4 });
  tree(k, 24.7, 27.0, { scale: 0.62 });
  for (let i = 0; i < 90; i++) {
    const [x, y] = [k.between(19, 27.8), k.between(23.3, 27)];
    if (Math.abs(x - middle) > 1.7) tuft(k, x, y, k.between(0.13, 0.22), 0.04);
  }

  // Notice board
  const [nx, ny] = [21.35, 24.0];
  for (const x of [-0.5, 0.5]) k.box("wood", "#7a5134", [nx + x - 0.035, ny - 0.035, 0], [0.07, 0.07, 1.3], 0.01);
  k.box("wood", "#7a5134", [nx - 0.52, ny - 0.03, 0.58], [1.04, 0.05, 0.68]);
  sign(k, "notice", [nx, ny + 0.026, 0.92]);
  k.box("wood", "#8a5f3e", [nx - 0.62, ny - 0.1, 1.28], [1.24, 0.24, 0.05]);

  const { gx, gy, h } = flagPole;
  k.box("concrete", "#d5c8af", [gx - 0.28, gy - 0.28, 0], [0.56, 0.56, 0.16]);
  k.box("concrete", "#d5c8af", [gx - 0.18, gy - 0.18, 0.16], [0.36, 0.36, 0.12]);
  k.cyl("metal", "#dfe3e6", [gx, gy, 0.28], 0.042, h - 0.28, { top: 0.028, sides: 10 });
  k.ball("metal", "#d2a044", [gx, gy, h + 0.04], 0.06, 8);
}

function students(k: Kit) {
  const middle = campusHall.gx + 3.2;
  passerBy(k, [middle - 0.4, 27.2, 0.06], 0.1, { bag: "#2f5fa3" });
  passerBy(k, [middle + 0.15, 27.1, 0.06], -0.1, { bag: "#8e6cc4" });
  passerBy(k, [middle + 0.5, 24.3, 0.24], Math.PI + 0.1, { bag: "#c9455a" });
  passerBy(k, [middle - 1.95, 25.4, 0.05], 1.4);
  passerBy(k, [middle - 1.5, 25.3, 0.05], -1.6, { pose: "carry" });
  passerBy(k, [21.2, 24.55, 0.05], Math.PI, { bag: "#2a9d8f" });
  person(k, [20.35, 24.65, 0.05], 0, { top: "#2f7f86", dupatta: "#e9c46a", pose: "sit" });
  person(k, [20.8, 24.65, 0.05], 0.15, { top: "#46505e", pose: "sit" });
  passerBy(k, [25.4, 23.5, 0.05], 2.2, { bag: "#46505e" });
  passerBy(k, [25.0, 23.65, 0.05], -0.6);
}

export function campus(k: Kit) {
  hall(k);
  tower(k);
  lawn(k);
  entrance(k);
  students(k);
}
