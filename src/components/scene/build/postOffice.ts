import { postOffice as b } from "@/lib/world";
import type { At, Kit } from "../kit";
import { Face, facade, hipRoof } from "./facade";
import { passerBy, person } from "./people";
import { flowerBed, hedge, tree } from "./plants";
import { bench, parcel, sign } from "./props";
import { mailVan, motorbike } from "./vehicles";

/* The post office: a brick building with a tiled roof, a pillar box, a phone booth and the mail van. */

const cream = "#f0e6d2";

function building(k: Kit) {
  facade(k, b, { walls: "brick", paint: "#ffffff", trim: cream, sash: "#f4efe4", hoods: false, coolers: false, parapet: 0 });
  hipRoof(k, b, b.h + 0.02, 1.05, 0.34);
  for (const side of ["s", "e"] as const) {
    const f = new Face(k, b, side);
    // Corner stones, alternately long and short.
    for (let i = 0; i < 9; i++) {
      const w = i % 2 ? 0.2 : 0.32;
      for (const u of [0, f.width - w]) f.box("concrete", cream, [u, 0.3 + i * 0.31], [w, 0.27, 0.035], 0.01);
    }
    f.box("concrete", cream, [0, 1.62], [f.width, 0.07, 0.05]);
  }
  const s = new Face(k, b, "s");
  s.box("wood", "#5e1a16", [3 - 1.4, 1.64], [2.8, 0.44, 0.09]);
  s.print("post-office", [3, 1.86, 0.096], { surface: "lightbox" });
  // Letter slot and opening hours beside the door.
  s.box("metal", "#d2a044", [3.78, 0.78], [0.34, 0.12, 0.03]);
  s.box("matte", "#1b1d21", [3.82, 0.82, 0.03], [0.26, 0.03, 0.005], 0);
  // Two brick chimneys.
  for (const x of [1.5, 4.4]) {
    k.box("brick", "#ffffff", [b.gx + x, b.gy + 1.0, b.h + 0.5], [0.32, 0.32, 1.0], 0);
    k.box("concrete", cream, [b.gx + x - 0.05, b.gy + 0.95, b.h + 1.5], [0.42, 0.42, 0.07]);
    for (const d of [0.08, 0.24]) k.cyl("matte", "#b4603c", [b.gx + x + d, b.gy + 1.16, b.h + 1.57], 0.05, 0.14, { sides: 8 });
  }
}

function pillarBox(k: Kit, at: At) {
  const red = "#c22b30";
  k.lathe("paint", "#1f2126", at, [[0, 0], [0.27, 0], [0.27, 0.12], [0.235, 0.14]], 20);
  k.lathe("paint", red, at, [[0.225, 0.13], [0.225, 1.0], [0.26, 1.03], [0.28, 1.08], [0.275, 1.13], [0.17, 1.21], [0, 1.24]], 20);
  k.lathe("paint", "#d2a044", at, [[0.229, 0.3], [0.233, 0.32], [0.229, 0.34]], 20);
  const [gx, gy, z] = at;
  k.box("matte", "#17191d", [gx - 0.12, gy + 0.21, z + 0.86], [0.24, 0.03, 0.035], 0);
  k.box("paint", red, [gx - 0.14, gy + 0.2, z + 0.9], [0.28, 0.07, 0.025], 0.008);
  sign(k, "letters", [gx, gy + 0.238, z + 0.72], { scale: 0.8 });
  k.place([gx, gy, z], Math.PI / 2, () => {
    k.box("matte", "#17191d", [-0.12, 0.21, 0.86], [0.24, 0.03, 0.035], 0);
    sign(k, "letters", [0, 0.238, 0.72], { scale: 0.8 });
  });
}

function phoneBooth(k: Kit, [gx, gy, z]: At) {
  const yellow = "#eec04a";
  const [w, h] = [0.96, 2.05];
  k.box("concrete", "#a9a094", [gx - 0.06, gy - 0.06, 0], [w + 0.12, w + 0.12, z + 0.06]);
  const base = z + 0.06;
  for (const x of [0, w - 0.09]) for (const y of [0, w - 0.09]) k.box("paint", yellow, [gx + x, gy + y, base], [0.09, 0.09, h]);
  k.box("paint", yellow, [gx - 0.05, gy - 0.05, base + h], [w + 0.1, w + 0.1, 0.28]);
  k.box("paint", "#d6a531", [gx + 0.04, gy + 0.04, base + h + 0.28], [w - 0.08, w - 0.08, 0.09]);
  // Glazed on three sides, open on the south.
  const [a, c] = [0.09, w - 0.09];
  const panes: [At, At][] = [[[gx + w - 0.03, gy + c, 0], [gx + w - 0.03, gy + a, 0]], [[gx + 0.03, gy + a, 0], [gx + 0.03, gy + c, 0]], [[gx + c, gy + 0.03, 0], [gx + a, gy + 0.03, 0]]];
  for (const [p, q] of panes) {
    k.quad("paint", yellow, [[p[0], p[1], base + 0.62], [q[0], q[1], base + 0.62], [q[0], q[1], base], [p[0], p[1], base]]);
    k.quad("paint", yellow, [[q[0], q[1], base + 0.62], [p[0], p[1], base + 0.62], [p[0], p[1], base], [q[0], q[1], base]]);
    k.quad("clear", "#cfe8ec", [[p[0], p[1], base + h], [q[0], q[1], base + h], [q[0], q[1], base + 0.62], [p[0], p[1], base + 0.62]]);
    for (const v of [0.62, 1.1, 1.58]) k.tube("paint", yellow, [[p[0], p[1], base + v], [q[0], q[1], base + v]], 0.02, 4);
    k.tube("paint", yellow, [[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, base + 0.62], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, base + h]], 0.016, 4);
  }
  sign(k, "phone", [gx + w / 2, gy + w + 0.056, base + h + 0.14], { lit: true });
  sign(k, "phone", [gx + w + 0.056, gy + w / 2, base + h + 0.14], { lit: true, turn: Math.PI / 2 });
  // The telephone, its receiver on a curly cord.
  k.box("paint", "#2c323c", [gx + 0.3, gy + 0.05, base + 0.92], [0.36, 0.16, 0.5]);
  k.box("metal", "#c4c9ce", [gx + 0.4, gy + 0.21, base + 1.0], [0.18, 0.02, 0.18], 0);
  k.tube("matte", "#15171b", [[gx + 0.34, gy + 0.25, base + 1.36], [gx + 0.33, gy + 0.27, base + 1.24], [gx + 0.34, gy + 0.25, base + 1.12]], [0.035, 0.022, 0.035], 7);
  k.tube("matte", "#15171b", Array.from({ length: 13 }, (_, i): At => [gx + 0.34 + Math.sin(i * 1.7) * 0.02, gy + 0.25 + Math.cos(i * 1.7) * 0.02, base + 1.1 - Math.sin((i / 12) * Math.PI) * 0.22 - i * 0.008]), 0.008, 3);
  k.box("wood", "#a5794a", [gx + 0.12, gy + 0.05, base + 0.78], [w - 0.24, 0.32, 0.04]);
  k.ball("glow", "#fff0cc", [gx + w / 2, gy + w / 2, base + h - 0.06], 0.07, 8);
  k.halo([gx + w / 2, gy + w / 2, base + h - 0.3], 0.7, "#ffcf8a");
  k.pool([gx + w / 2, gy + w + 0.1], 2, "#ffcf8a");
}

export function postOffice(k: Kit) {
  building(k);
  pillarBox(k, [32.55, 34.2, 0.05]);
  phoneBooth(k, [23.7, 33.3, 0.05]);

  // Parcels waiting by the steps, some on a hand truck.
  parcel(k, [30.45, 35.05, 0.05], [0.58, 0.5, 0.42], 0.1);
  parcel(k, [30.42, 35.03, 0.47], [0.4, 0.36, 0.3], -0.15);
  parcel(k, [31.1, 35.1, 0.05], [0.4, 0.42, 0.3], -0.25);
  parcel(k, [30.85, 35.45, 0.05], [0.3, 0.26, 0.2], 0.5);
  k.place([31.75, 34.95, 0.05], 0.4, () => {
    for (const x of [-0.17, 0.17]) {
      k.tube("paint", "#2f62a3", [[x, 0, 0.1], [x, -0.22, 1.05], [x * 0.8, -0.32, 1.12]], 0.02, 5);
      k.place([x * 1.25 - 0.03, -0.02, 0.1], [0, 0, -Math.PI / 2], () => k.cyl("matte", "#1b1d21", [0, 0, 0], 0.1, 0.06, { sides: 12 }));
    }
    for (const v of [0.4, 0.75]) k.tube("paint", "#2f62a3", [[-0.17, -0.02 - v * 0.21, v], [0.17, -0.02 - v * 0.21, v]], 0.016, 4);
    k.box("metal", "#8b9096", [-0.2, -0.02, 0.06], [0.4, 0.26, 0.02], 0);
    k.place([0, 0.1, 0.08], [0.16, 0, 0], () => {
      parcel(k, [0, 0, 0], [0.42, 0.3, 0.32]);
      parcel(k, [0.02, 0, 0.32], [0.34, 0.28, 0.26], 0.1);
    });
  });

  mailVan(k, [34.35, 32.9, 0.05], -Math.PI / 2);
  motorbike(k, [33.2, 35.0, 0.05], 0.3);
  person(k, [32.1, 34.85, 0.05], -0.6, { top: "#a9884f", legs: "#8a6d3c", cap: "#8a6d3c", short: true, pose: "carry" });
  passerBy(k, [28.7, 35.35, 0.05], Math.PI - 0.1, { pose: "carry" });
  passerBy(k, [27.75, 35.5, 0.05], 2.5);
  person(k, [24.2, 33.85, 0.1], Math.PI, { top: "#5b7db1", pose: "reach" });

  // Flower boxes along the front, a hedge at the back, and shade by the booth.
  for (const x of [25.75, 30.05]) {
    k.box("brick", "#ffffff", [x, 34.72, 0], [1.35, 0.42, 0.26], 0);
    k.box("earth", "#8a6a4a", [x + 0.05, 34.77, 0.25], [1.25, 0.32, 0.02], 0);
    if (x < 30) flowerBed(k, [x + 0.08, 34.8, 0.26], [1.2, 0.26], ["#e63946", "#f5efe6", "#f4a261"]);
  }
  hedge(k, [25.4, 30.62, 0.05], [6.2, 0.28, 0.4]);
  bench(k, [24.2, 35.35, 0.05], 0);
  tree(k, 24.3, 31.7, { scale: 0.95 });
  tree(k, 35.25, 35.1, { scale: 0.7, bloom: 0.5 });
  tree(k, 32.7, 31.4, { scale: 0.75 });
}
