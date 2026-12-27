import { stalls } from "@/lib/world";
import { shade, type At, type Kit } from "../kit";
import { truckArt } from "../palette";
import type { PrintName } from "../prints";
import { passerBy, person } from "./people";
import { tree, tuft } from "./plants";
import { bulbs, crate, parasol, pot, produce, sack, sign, stripedCloth } from "./props";
import { motorbike } from "./vehicles";

/* The bazaar: six open stalls, each selling something different, and the crowd between them. */

const [W, D] = [stalls[0].w, stalls[0].d];
/** Top of the counter at its back and front edge; goods lie on the slope between. */
const COUNTER = { back: 0.92, front: 0.68, from: 1.45, to: 2.5 };
const counterAt = (x: number, t: number): At => [x, COUNTER.from + (COUNTER.to - COUNTER.from) * t, COUNTER.back + (COUNTER.front - COUNTER.back) * t];

/** Draws goods lying on the sloping counter, in their own frame. */
function onCounter(k: Kit, x: number, t: number, draw: () => void) {
  k.place(counterAt(x, t), [Math.atan2(COUNTER.back - COUNTER.front, COUNTER.to - COUNTER.from), 0, 0], draw);
}

/* ---------------- What each stall sells ---------------- */

function fruit(k: Kit) {
  const kinds: [string, number][] = [["#f08a24", 0.066], ["#c62f2f", 0.062], ["#f0c33c", 0.056], ["#7fae3c", 0.06], ["#e9a13b", 0.074]];
  kinds.forEach(([color, r], i) => {
    const x = 0.36 + i * 0.57;
    onCounter(k, x, 0.24, () => produce(k, [0, 0, 0.01], color, { size: [0.52, 0.46, 0.16], r }));
    const [next] = kinds[(i + 2) % kinds.length];
    onCounter(k, x, 0.74, () => produce(k, [0, 0, 0.01], next, { size: [0.52, 0.46, 0.16], r: 0.06 }));
  });
  // Watermelons on the ground, one cut open.
  for (const [x, y, z] of [[0.45, 3.0, 0.2], [0.8, 2.95, 0.2], [0.62, 3.25, 0.19], [0.64, 3.04, 0.44]]) {
    k.ball("matte", k.vary("#3d7a37"), [x, y, z], [0.19, 0.165, 0.165], 10);
  }
  produce(k, [1.7, 3.05, 0.05], "#e3563b", { size: [0.6, 0.5, 0.32] });
  produce(k, [2.45, 3.0, 0.05], "#8fb84a", { size: [0.6, 0.5, 0.32], r: 0.07, turn: 0.12 });
  // Bananas hanging in the front.
  for (const x of [0.5, 0.95, 2.1]) {
    k.tube("matte", "#6b5a3a", [[x, 2.55, 1.7], [x, 2.55, 1.48]], 0.01, 3);
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9;
      k.tube("matte", k.vary("#e8c13a"), [[x, 2.55, 1.5], [x + Math.cos(a) * 0.08, 2.55 + Math.sin(a) * 0.08, 1.42], [x + Math.cos(a) * 0.07, 2.55 + Math.sin(a) * 0.07, 1.3]], [0.014, 0.024, 0.01], 5);
    }
  }
}

function spices(k: Kit) {
  const colors = ["#d99a1f", "#a3301c", "#7a4a22", "#c9b458", "#55722e", "#c85a1e", "#e6d7b0", "#8b2d2a"];
  for (let i = 0; i < 8; i++) {
    const [x, t] = [0.42 + (i % 4) * 0.72, i < 4 ? 0.24 : 0.74];
    onCounter(k, x, t, () => {
      k.lathe("metal", "#c9974a", [0, 0, 0], [[0, 0], [0.16, 0], [0.24, 0.09], [0.25, 0.1], [0.225, 0.09]], 16);
      k.lathe("matte", k.vary(colors[i], 0.08), [0, 0, 0.075], [[0.225, 0], [0.1, 0.13], [0, 0.2]], 14);
      k.tube("metal", "#c4c9ce", [[0.06, 0.05, 0.14], [0.2, 0.13, 0.24]], [0.022, 0.008], 4);
    });
  }
  colors.slice(0, 5).forEach((c, i) => sack(k, [0.35 + i * 0.58, 3.02 + (i % 2) * 0.1, 0.05], c, 1.05));
  // Garlic and dried chillies on strings.
  for (const [x, color] of [[0.4, "#efe7d4"], [0.75, "#a3301c"], [2.3, "#a3301c"], [2.65, "#efe7d4"]] as const) {
    for (let i = 0; i < 7; i++) k.ball("matte", k.vary(color), [x + k.between(-0.03, 0.03), 2.55 + k.between(-0.03, 0.03), 1.62 - i * 0.06], color === "#efe7d4" ? 0.042 : [0.022, 0.022, 0.045], 5);
  }
}

function cloths(k: Kit) {
  const colors = ["#c9294a", "#e3a52f", "#1f7f86", "#7a3f9c", "#e2683c", "#2f5fa3", "#d95a90", "#3f8f56"];
  for (let i = 0; i < 8; i++) {
    const x = 0.3 + (i * 2.4) / 7;
    onCounter(k, x, 0.5, () => {
      k.rod("fabric", colors[i], [0, -0.45, 0.095], "y", 0.09, 0.9, { sides: 12 });
      k.rod("matte", "#c9ae7c", [0, -0.455, 0.095], "y", 0.022, 0.91, { sides: 6 });
      if (i < 7) k.rod("fabric", colors[(i + 3) % 8], [0.172, -0.4, 0.24], "y", 0.085, 0.8, { sides: 12 });
    });
  }
  // Lengths of cloth draped from the front rail.
  for (let i = 0; i < 6; i++) {
    const x = i < 3 ? 0.14 + i * 0.27 : 2.05 + (i - 3) * 0.27;
    const drop = k.between(0.72, 0.95);
    k.sheet("fabric", (_, v) => (v > 0.86 ? "#e9c46a" : colors[(i * 3 + 1) % 8]), (u, v) => [x + u * 0.24, 2.58 + Math.sin(u * 9 + i) * 0.02, 1.66 - v * drop], 5, 8);
  }
  for (let i = 0; i < 4; i++) k.box("fabric", k.vary(colors[(i * 2 + 1) % 8]), [0.95, 2.8, 0.05 + i * 0.085], [0.5, 0.36, 0.08], 0.02);
  for (let i = 0; i < 3; i++) k.box("fabric", k.vary(colors[(i * 2 + 4) % 8]), [1.55, 2.85, 0.05 + i * 0.085], [0.5, 0.36, 0.08], 0.02);
}

function pottery(k: Kit) {
  const glaze = ["#2f5fa3", "#e8e2d2", "#1f7f86", "#b4603c", "#d9a441"];
  const vase = (at: At, r: number, color: string) => {
    k.lathe("gloss", color, at, [[0, 0], [r * 0.6, 0], [r, r * 0.9], [r * 0.85, r * 1.6], [r * 0.4, r * 2.1], [r * 0.42, r * 2.4], [r * 0.6, r * 2.6], [r * 0.5, r * 2.55]], 14);
    k.lathe("gloss", "#f1ece0", at, [[r * 1.005, r * 0.86], [r * 1.012, r * 0.95], [r * 1.0, r * 1.06]], 14);
  };
  for (let i = 0; i < 10; i++) onCounter(k, 0.35 + (i % 5) * 0.58, i < 5 ? 0.22 : 0.74, () => (i % 3 === 1 ? pot(k, [0, 0, 0], 0.15) : vase([0, 0, 0], k.between(0.11, 0.15), glaze[i % 5])));
  for (const [x, y, r] of [[0.35, 3.0, 0.2], [0.8, 3.1, 0.16], [1.15, 2.95, 0.22], [2.2, 3.0, 0.2], [2.6, 3.08, 0.17]]) pot(k, [x, y, 0.05], r);
  vase([1.7, 3.0, 0.05], 0.2, "#2f5fa3");
  // Coloured glass lanterns.
  for (const [x, color, drop] of [[0.4, "#ff9d4d", 0.22], [0.85, "#6fd0ff", 0.34], [1.9, "#ffd166", 0.3], [2.3, "#ff7a90", 0.2], [2.65, "#8ff0b0", 0.36]] as const) {
    const at: At = [x, 2.6, 1.62 - drop];
    k.tube("matte", "#2b2f36", [[x, 2.6, 1.72], [x, 2.6, 1.62 - drop + 0.16]], 0.007, 3);
    k.lathe("glow", color, at, [[0.02, 0], [0.075, 0.05], [0.08, 0.1], [0.03, 0.15]], 9);
    k.lathe("metal", "#b98a3c", [x, 2.6, 1.62 - drop + 0.145], [[0.045, 0], [0.012, 0.035]], 9);
    k.halo([x, 2.6, 1.7 - drop], 0.62, color);
  }
}

function carpets(k: Kit) {
  // Rugs over the counter, hung at the sides and spread on the ground.
  for (const [i, x] of [0.52, 1.5, 2.48].entries()) onCounter(k, x, 0.5, () => k.place([0, 0, 0.03], [-Math.PI / 2, 0, 0], () => sign(k, `rug-${i % 2}` as PrintName, [0, 0, 0], { scale: 0.85 })));
  k.place([0.95, 3.35, 0.062], [-Math.PI / 2, 0.12, 0], () => sign(k, "rug-1", [0, 0, 0], { scale: 0.95 }));
  k.place([2.15, 3.3, 0.064], [-Math.PI / 2, -0.1, 0], () => sign(k, "rug-0", [0, 0, 0], { scale: 0.95 }));
  for (const [x, c] of [[0.2, "#8f1f2b"], [0.42, "#1d5c63"], [2.7, "#7a2a22"], [2.88, "#1f2f57"]] as const) {
    k.place([x, 2.78, 0.05], [k.between(-0.06, 0), 0, k.between(-0.05, 0.05)], () => {
      k.cyl("fabric", c, [0, 0, 0], 0.1, 1.15, { sides: 12 });
      k.cyl("fabric", "#e6d9bd", [0, 0, 1.15], 0.085, 0.004, { sides: 12 });
    });
  }
  sign(k, "rug-0", [0.62, 2.62, 1.12], { scale: 0.62 });
  sign(k, "rug-1", [2.36, 2.62, 1.12], { scale: 0.62 });
}

function brassware(k: Kit) {
  const brass = "#d2a044";
  const copper = "#c0693c";
  for (let i = 0; i < 9; i++) {
    const color = i % 3 === 1 ? copper : brass;
    onCounter(k, 0.38 + (i % 5) * 0.56 + (i > 4 ? 0.28 : 0), i < 5 ? 0.22 : 0.74, () => {
      if (i % 3 === 0) {
        // Teapot
        k.ball("metal", color, [0, 0, 0.11], [0.11, 0.11, 0.1], 10);
        k.lathe("metal", color, [0, 0, 0.19], [[0.07, 0], [0.03, 0.045], [0.018, 0.08], [0, 0.085]], 9);
        k.tube("metal", color, [[0.09, 0, 0.09], [0.18, 0, 0.15], [0.21, 0, 0.22]], [0.03, 0.017, 0.012], 5);
        k.tube("metal", color, [[-0.09, 0, 0.16], [-0.18, 0, 0.17], [-0.17, 0, 0.07], [-0.1, 0, 0.06]], 0.012, 4);
      } else if (i % 3 === 1) {
        k.lathe("metal", color, [0, 0, 0], [[0, 0], [0.13, 0], [0.16, 0.1], [0.15, 0.17], [0.17, 0.2], [0.16, 0.2], [0.13, 0.1], [0, 0.02]], 14);
      } else {
        k.lathe("metal", color, [0, 0, 0], [[0, 0], [0.08, 0], [0.03, 0.04], [0.025, 0.12], [0.08, 0.18], [0.11, 0.27], [0.1, 0.28], [0.02, 0.19]], 12);
      }
    });
  }
  // Trays hung along the front, and a stack of pots.
  for (const [i, x] of [0.4, 0.95, 2.05, 2.6].entries()) k.place([x, 2.58, 1.36], [Math.PI / 2, 0, 0], () => k.lathe("metal", i % 2 ? copper : brass, [0, 0, 0], [[0, 0], [0.12, 0], [0.19, 0.025], [0.2, 0.03], [0.18, 0.03], [0.11, 0.012], [0, 0.012]], 18));
  for (const [x, y, r] of [[0.45, 3.0, 0.22], [1.0, 3.08, 0.18], [2.4, 3.0, 0.24]]) {
    for (let j = 0; j < 3; j++) k.lathe("metal", j % 2 ? copper : brass, [x, y, 0.05 + j * r * 0.72], [[0, 0], [r * 0.7, 0], [r * (1 - j * 0.12), r * 0.5], [r * (0.92 - j * 0.12), r * 0.7]], 14);
  }
  // A hookah
  k.lathe("gloss", "#1f5f6b", [1.7, 3.05, 0.05], [[0, 0], [0.12, 0], [0.13, 0.09], [0.045, 0.24]], 12);
  k.lathe("metal", brass, [1.7, 3.05, 0.28], [[0.045, 0], [0.02, 0.05], [0.035, 0.12], [0.016, 0.2], [0.03, 0.3], [0.014, 0.42], [0.06, 0.5], [0.065, 0.54], [0, 0.52]], 10);
  k.tube("fabric", "#a3222d", [[1.72, 3.08, 0.5], [1.95, 3.2, 0.42], [2.02, 3.3, 0.12], [1.86, 3.4, 0.08]], 0.018, 5);
}

const wares = [fruit, spices, cloths, pottery, carpets, brassware];

/* ---------------- Stalls ---------------- */

/** The shelter: plank walls, posts, a cloth roof in stripes, a counter and the name board. */
function stall(k: Kit, i: number) {
  const color = truckArt[i % truckArt.length];
  k.box("concrete", "#b5a68c", [-0.05, -0.05, 0], [W + 0.1, D + 0.1, 0.1]);
  for (let x = 0; x < W - 0.01; x += 0.2) k.box("wood", k.vary("#9a7148", 0.16), [x + 0.005, 0, 0.1], [0.19, 0.07, 1.68], 0);
  for (const x of [0, W - 0.07]) for (let y = 0.08; y < 1.3; y += 0.2) k.box("wood", k.vary("#94693f", 0.16), [x, y, 0.1], [0.07, 0.19, 1.35], 0);
  for (const x of [0.03, W - 0.12]) for (const y of [1.32, D - 0.12]) k.box("wood", "#6b4a30", [x, y, 0.1], [0.09, 0.09, 1.68]);
  k.box("wood", "#6b4a30", [0, D - 0.11, 1.7], [W, 0.07, 0.08]);

  // The cloth sags between its battens. Every other stall has a pitched roof.
  const pitched = i % 2 === 1;
  const roof = (u: number, t: number): At => {
    const sag = 0.05 * Math.sin(u * Math.PI * 2) ** 2;
    const slope = pitched ? 0.42 * (1 - Math.abs(2 * t - 1) ** 1.25) : 0.36 * (1 - t);
    return [-0.24 + u * (W + 0.48), -0.24 + t * (D + 0.62), 1.76 + slope - sag * Math.sin(t * Math.PI)];
  };
  stripedCloth(k, roof, W, color, "#f8f0de", 0.1);
  // Side hems
  for (const u of [0, 1]) {
    k.sheet("fabric", color, (a, v) => {
      const [x, y, z] = roof(u, u ? 1 - a : a);
      return [x, y, z - v * 0.12];
    }, 8, 1);
  }

  // Shelves at the back with jars and boxes.
  for (const z of [0.85, 1.25]) {
    k.box("wood", "#a5794a", [0.1, 0.07, z], [W - 0.2, 0.26, 0.035], 0);
    for (let x = 0.24; x < W - 0.2; x += k.between(0.17, 0.28)) {
      if (k.random() < 0.6) k.cyl("gloss", k.vary(truckArt[Math.floor(k.random() * 6)], 0.2), [x, 0.2, z + 0.035], 0.06, k.between(0.12, 0.22), { sides: 9 });
      else k.box("matte", k.vary("#c39a63", 0.2), [x - 0.07, 0.12, z + 0.035], [0.14, 0.16, k.between(0.1, 0.2)]);
    }
  }

  // Counter with a cloth front.
  const { back, front, from, to } = COUNTER;
  k.quad("wood", "#a5794a", [[0.1, from, back], [W - 0.1, from, back], [W - 0.1, to, front], [0.1, to, front]]);
  k.sheet("fabric", (_, v) => (v > 0.72 && v < 0.9 ? "#f3dca0" : shade(color, 0.72)), (u, v) => [0.1 + u * (W - 0.2), to + 0.01 + 0.018 * Math.sin(u * 40) * v, front - v * (front - 0.12)], 44, 6);
  for (const [x, s] of [[0.1, -1], [W - 0.1, 1]]) k.quad("fabric", shade(color, 0.72), s < 0 ? [[x, from, back], [x, to, front], [x, to, 0.12], [x, from, 0.12]] : [[x, to, front], [x, from, back], [x, from, 0.12], [x, to, 0.12]]);

  // Name board on the front edge of the roof.
  const [, by, bz] = roof(0.5, 1);
  k.box("wood", "#4a3324", [W / 2 - 1.16, by - 0.06, bz + 0.04], [2.32, 0.05, 0.52]);
  sign(k, `stall-${i}` as PrintName, [W / 2, by - 0.004, bz + 0.3], { lit: true, scale: 1.0 });
  for (const x of [W / 2 - 0.9, W / 2 + 0.9]) k.tube("wood", "#6b4a30", [[x, by - 0.05, bz + 0.45], [x, D - 0.1, 1.76]], 0.02, 4);

  // Bulbs over the goods.
  for (const x of [0.75, 1.5, 2.25]) {
    k.tube("matte", "#23252a", [[x, 2.2, 1.78], [x, 2.2, 1.5]], 0.007, 3);
    k.lathe("paint", "#2f6f73", [x, 2.2, 1.46], [[0.1, 0], [0.03, 0.07], [0, 0.08]], 10);
    k.ball("glow", "#ffe2a8", [x, 2.2, 1.455], 0.036, 7);
    k.halo([x, 2.2, 1.45], 0.75, "#ffb765");
  }
  k.pool([W / 2, 2.3], 2.5, "#ffb469");
}

/** A handcart heaped with fruit, under its own umbrella. */
function handcart(k: Kit, at: At, turn: number, color: string, fruitColor: string) {
  k.place(at, turn, () => {
    k.box("wood", "#a5794a", [-0.62, -0.38, 0.52], [1.24, 0.76, 0.06]);
    for (const [x, y, w, d] of [[-0.62, -0.38, 1.24, 0.05], [-0.62, 0.33, 1.24, 0.05], [-0.62, -0.38, 0.05, 0.76], [0.57, -0.38, 0.05, 0.76]]) k.box("paint", color, [x, y, 0.58], [w, d, 0.13]);
    for (const x of [-0.4, 0.4]) {
      for (const y of [-0.4, 0.4]) {
        k.place([x, y - 0.025, 0.24], [Math.PI / 2, 0, 0], () => k.lathe("matte", "#23252a", [0, 0, 0], [[0.2, 0.005], [0.235, 0], [0.24, 0.025], [0.235, 0.05], [0.2, 0.045], [0.2, 0.005]], 18));
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 4;
          k.tube("metal", "#a4abb1", [[x - Math.cos(a) * 0.2, y, 0.24 - Math.sin(a) * 0.2], [x + Math.cos(a) * 0.2, y, 0.24 + Math.sin(a) * 0.2]], 0.007, 3);
        }
        k.box("wood", "#7a5134", [x - 0.03, y > 0 ? 0.3 : -0.35, 0.24], [0.06, 0.05, 0.3], 0);
      }
    }
    for (const y of [-0.3, 0.3]) k.rod("wood", "#7a5134", [0.6, y, 0.6], "x", 0.022, 0.42, { sides: 6 });
    for (let layer = 0; layer < 3; layer++) {
      const [nx, ny] = [9 - layer * 2, 5 - layer];
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) k.ball("matte", k.vary(fruitColor, 0.18), [(i - (nx - 1) / 2) * 0.122, (j - (ny - 1) / 2) * 0.122, 0.63 + layer * 0.088], 0.066, 6);
    }
    parasol(k, [-0.5, -0.28, 0.5], color, { r: 0.78, height: 1.25, lean: 0.14, turn: 0.4 });
    // Scales
    k.tube("metal", "#a4abb1", [[0.45, -0.25, 0.7], [0.45, -0.25, 1.05]], 0.012, 4);
    k.lathe("metal", "#c4c9ce", [0.45, -0.25, 1.05], [[0, 0], [0.09, 0.015], [0.1, 0.03], [0, 0.02]], 12);
  });
}

export function bazaar(k: Kit) {
  stalls.forEach((s, i) => {
    k.place([s.gx, s.gy, 0], 0, () => {
      stall(k, i);
      wares[i % wares.length](k);
      person(k, [1.5 + (i % 3) * 0.35 - 0.35, 1.02, 0.1], 0.1 * (i % 2 ? 1 : -1), { top: ["#ece5d6", "#5b7db1", "#c9b48a"][i % 3], legs: "#ece5d6", cap: i % 2 ? "#f1ece0" : undefined, pose: i % 3 ? "stand" : "reach" });
    });
  });

  // Lights strung across the middle lane.
  const posts: At[] = [[0.5, 21.1, 2.75], [5.6, 22.6, 2.75], [10.6, 21.1, 2.75], [15.1, 22.5, 2.75]];
  for (const [x, y] of posts) k.cyl("wood", "#6b4a30", [x, y, 0], 0.045, 2.85, { sides: 7 });
  for (let i = 0; i < posts.length - 1; i++) bulbs(k, posts[i], posts[i + 1], 9, 0.42);

  handcart(k, [6.2, 21.75, 0.05], 0.25, "#2a9d8f", "#f08a24");
  handcart(k, [13.2, 27.0, 0.05], -0.12, "#c9294a", "#e8c13a");
  motorbike(k, [1.0, 27.0, 0.05], 0.5);
  motorbike(k, [1.55, 27.05, 0.05], 0.42, "#2f5fa3");
  for (const [x, y, t] of [[0.6, 17.3, 0.2], [0.75, 17.9, 0.5], [14.95, 18.6, 0.3], [5.4, 24.6, 0.1]]) crate(k, [x, y, 0.05], undefined, t);
  crate(k, [0.68, 17.55, 0.36], undefined, 0.4);

  // Shoppers: some at the counters, some walking, a few talking in pairs.
  const north = Math.PI;
  for (const [x, y, turn] of [
    [2.2, 21.9, north + 0.2], [3.6, 21.75, north - 0.3], [8.3, 21.95, north], [12.4, 21.85, north + 0.3], [13.7, 21.9, north - 0.2],
    [2.6, 26.8, north - 0.1], [7.4, 26.95, north + 0.15], [8.4, 26.85, north], [11.95, 26.75, north + 0.1],
    [5.5, 19.4, 0.1], [10.55, 18.6, 2.9], [10.5, 24.2, 0.2], [5.75, 25.3, 3.0], [4.6, 21.4, 1.4], [9.7, 21.35, -1.5], [14.9, 24.6, 0.3],
  ]) passerBy(k, [x, y, 0.05], turn, { pose: k.random() < 0.3 ? "carry" : "stand" });
  passerBy(k, [6.75, 22.5, 0.05], 2.6, { pose: "reach" });
  passerBy(k, [10.35, 27.05, 0.05], 1.9);
  passerBy(k, [10.8, 27.0, 0.05], -1.8, { pose: "wave" });

  for (const [x, y] of [[0.6, 26.4], [5.2, 26.7], [10.2, 26.2], [14.75, 26.5]]) tree(k, x, y, { scale: k.between(0.85, 1) });
  tree(k, 0.6, 21.9, { scale: 0.8 });
  for (let i = 0; i < 46; i++) {
    const edge = i % 2 ? k.between(0.1, 0.5) : k.between(14.9, 15.4);
    tuft(k, edge, k.between(16.7, 27.3), k.between(0.16, 0.28), 0.05);
  }
}
