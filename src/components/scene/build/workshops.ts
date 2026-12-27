import { workshops as units } from "@/lib/world";
import { shade, type At, type Kit } from "../kit";
import type { PrintName } from "../prints";
import { Face } from "./facade";
import { pad } from "./ground";
import { person } from "./people";
import { tree, tuft } from "./plants";
import { airHandler, clothesline, crate, dish, sign, solarPanel, tyre, waterTank } from "./props";
import { rickshawBody } from "./rickshaw";
import { motorbike } from "./vehicles";

/* Workshop row: four open-fronted units facing east, each with its own trade, and a busy yard. */

const accents = ["#d23b40", "#2a9d8f", "#e2ab3a", "#457b9d"];
const plasters = ["#e8dcc8", "#dfe3d8", "#ecd9bf", "#d9dee4"];
/** The part of each unit behind the open front. */
const BAY = 1.15;

/** Something round lying on its side against a wall, end on. */
const drum = (k: Kit, at: At, color: string) => {
  k.lathe("paint", color, at, [[0, 0], [0.2, 0], [0.2, 0.17], [0.212, 0.19], [0.2, 0.21], [0.2, 0.37], [0.212, 0.39], [0.2, 0.41], [0.2, 0.58], [0.185, 0.58], [0.185, 0.565], [0, 0.565]], 16);
  k.cyl("metal", "#8b9096", [at[0] + 0.1, at[1], at[2] + 0.565], 0.03, 0.025, { sides: 8 });
};

/** Tools hung on the back wall of a bay. `f` faces out of it. */
function toolWall(f: Face, color: string) {
  f.box("wood", "#b98a56", [0.42, 0.78], [1.46, 0.72, 0.03], 0);
  for (let i = 0; i < 8; i++) {
    const u = 0.52 + i * 0.17;
    const long = f.k.between(0.22, 0.46);
    f.box("metal", "#aeb5bb", [u, 1.42 - long, 0.03], [0.035, long, 0.02], 0);
    f.box("paint", i % 2 ? color : "#2c323c", [u - 0.015, 1.42 - long * 0.42, 0.03], [0.065, long * 0.42, 0.035], 0.01);
  }
}

function unit(k: Kit, i: number) {
  const { gx, gy, w, d, h } = units[i];
  const color = accents[i];
  const wall = plasters[i];
  const shell = { gx, gy, w, d, h };
  // Solid back part, then side walls, lintel and roof around the open bay.
  k.box("concrete", shade(wall, 0.5), [gx - 0.05, gy - 0.05, 0], [w - BAY + 0.05, d + 0.1, 0.22]);
  k.box("plaster", wall, [gx, gy, 0], [w - BAY, d, h], 0.02);
  for (const y of [gy, gy + d - 0.26]) k.box("plaster", wall, [gx + w - BAY, y, 0], [BAY, 0.26, h], 0.02);
  k.box("plaster", wall, [gx + w - BAY, gy + 0.26, 1.72], [BAY, d - 0.52, h - 1.72], 0.02);
  k.box("concrete", "#8f887d", [gx + w - BAY, gy + 0.26, 0], [BAY + 0.1, d - 0.52, 0.07], 0);
  // The shutter's box and guides, with its last few slats showing.
  const front = new Face(k, shell, "e");
  for (let s = 0; s < 3; s++) front.box("paint", k.vary(color, 0.05), [0.28, 1.45 + s * 0.09, -0.05], [d - 0.56, 0.085, 0.04], 0.015);
  front.box("metal", "#7b8288", [0.26, 1.7], [d - 0.52, 0.06, 0.05], 0);
  for (const u of [0.24, d - 0.29]) front.box("metal", "#7b8288", [u, 0.05, -0.04], [0.05, 1.66, 0.06], 0);

  // Name board, tin awning on struts, and a lamp inside.
  front.box("paint", shade(color, 0.55), [d / 2 - 1.06, 1.93], [2.12, 0.5, 0.06]);
  front.print(`shop-${i}` as PrintName, [d / 2, 2.18, 0.066], { surface: "lightbox" });
  const eave = (u: number, t: number): At => front.at(0.05 + u * (d - 0.1), 1.9 - t * 0.33, 0.02 + t * 0.95);
  k.sheet("corrugated", shade(color, 1.1), eave, 2, 3, { uv: (u, t) => [u * (d - 0.1), t] });
  k.sheet("corrugated", shade(color, 0.6), (u, t) => { const [x, y, z] = eave(1 - u, t); return [x, y, z - 0.012]; }, 2, 3);
  for (const u of [0.1, d - 0.1]) k.tube("metal", "#7b8288", [front.at(u, 1.6, 0.9), front.at(u, 1.3, 0.02)], 0.016, 4);
  const lamp: At = [gx + w - 0.6, gy + d / 2, 1.6];
  k.lathe("paint", "#2f6f73", lamp, [[0.13, 0], [0.04, 0.08], [0, 0.1]], 12);
  k.ball("glow", "#ffe2a8", [lamp[0], lamp[1], 1.59], 0.05, 8);
  k.halo([lamp[0], lamp[1], 1.56], 1.3, "#ffb765");
  k.pool([gx + w + 0.25, gy + d / 2], 2.3, "#ffb469");
  toolWall(new Face(k, { ...shell, w: w - BAY }, "e"), color);
  // Workbench along the bay's back wall.
  k.box("wood", "#a5794a", [gx + w - BAY + 0.02, gy + 0.32, 0.56], [0.42, d - 0.64, 0.05]);
  for (const y of [gy + 0.36, gy + d - 0.44]) k.box("wood", "#7a5134", [gx + w - BAY + 0.3, y, 0.07], [0.07, 0.07, 0.5], 0);
  k.box("metal", "#5c6770", [gx + w - BAY + 0.12, gy + 0.6, 0.61], [0.16, 0.24, 0.13]);
  k.cyl("paint", color, [gx + w - BAY + 0.2, gy + d - 0.75, 0.61], 0.055, 0.16, { sides: 9 });
  k.cyl("paint", "#d9dee4", [gx + w - BAY + 0.24, gy + d - 0.95, 0.61], 0.05, 0.12, { sides: 9 });

  // Roof edge
  for (const [x, y, pw, pd] of [[gx, gy, w, 0.1], [gx, gy + d - 0.1, w, 0.1], [gx, gy, 0.1, d], [gx + w - 0.1, gy, 0.1, d]]) k.box("concrete", shade(wall, 0.86), [x, y, h], [pw, pd, 0.2]);
  k.box("concrete", "#b3a794", [gx + 0.1, gy + 0.1, h], [w - 0.2, d - 0.2, 0.03], 0);

  // Barred window and a drainpipe on the south wall.
  const south = new Face(k, shell, "s");
  south.glass([0.7, 1.0, 0.012], [0.7, 0.6], i % 2 === 0, 6);
  for (const [u, v, bw, bh] of [[0.63, 0.94, 0.84, 0.07], [0.63, 1.59, 0.84, 0.07], [0.63, 0.94, 0.07, 0.72], [1.4, 0.94, 0.07, 0.72]]) south.box("concrete", "#cbbfa8", [u, v], [bw, bh, 0.06], 0);
  for (let j = 1; j < 6; j++) south.box("metal", "#4a5057", [0.7 + j * 0.115, 1.0, 0.03], [0.016, 0.6, 0.016], 0);
  k.tube("matte", "#8d9298", [south.at(2.1, 0.05, 0.06), south.at(2.1, h, 0.06)], 0.032, 6);
}

function rooftops(k: Kit) {
  const z = units[0].h + 0.03;
  const roof = (i: number, x: number, y: number): At => [units[i].gx + x, units[i].gy + y, z];
  waterTank(k, roof(0, 0.65, 0.65));
  for (const [x, y, t] of [[1.6, 0.6, 0], [1.6, 0.6, 1], [2.15, 0.75, 0], [1.9, 1.35, 0]]) tyre(k, [units[0].gx + x, units[0].gy + y, z + t * 0.15], 0, 0.26);
  dish(k, roof(0, 2.9, 1.6), 0.26);
  solarPanel(k, roof(1, 1.1, 1.1), 1.5, 1);
  solarPanel(k, roof(1, 2.65, 1.1), 1.35, 1);
  clothesline(k, roof(2, 0.4, 1.7), 2.4);
  waterTank(k, roof(2, 0.65, 0.65), "#2f62a3");
  crate(k, roof(2, 2.7, 0.65), [0.6, 0.45, 0.3], 0.3);
  airHandler(k, roof(3, 1.0, 1.1), [1, 0.8, 0.5]);
  waterTank(k, roof(3, 2.6, 0.7));
  // Planks and pipes left on the last roof.
  for (let i = 0; i < 4; i++) k.box("wood", k.vary("#b08a5a"), [units[3].gx + 1.9, units[3].gy + 1.45 + i * 0.13, z], [1.3, 0.11, 0.05], 0);
}

function yard(k: Kit) {
  // Oil stains and tyre marks on the concrete.
  for (const [x, y, r] of [[34.3, 18.0, 0.42], [34.9, 20.7, 0.34], [34.1, 23.4, 0.46], [35.1, 25.4, 0.3], [34.5, 26.3, 0.4], [33.7, 21.6, 0.26]]) {
    k.sheet("asphalt", "#6d6458", (u, v) => {
      const a = u * Math.PI * 2;
      const wide = r * v * (1 + 0.22 * Math.sin(a * 3 + x) + 0.12 * Math.sin(a * 5 + y));
      return [x + Math.cos(a) * wide, y + Math.sin(a) * wide * 0.8, 0.0535];
    }, 20, 1);
  }
  const east = units[0].gx + units[0].w;
  const by = (i: number, y: number) => units[i].gy + y;
  // Tyres and a jacked-up motorbike by the first door.
  for (let j = 0; j < 4; j++) tyre(k, [east + 0.42, by(0, 0.3), 0.05 + j * 0.15], j * 0.5, 0.27);
  for (let j = 0; j < 2; j++) tyre(k, [east + 0.98, by(0, 0.34), 0.05 + j * 0.15], j, 0.27);
  tyre(k, [east + 0.12, by(0, 2.1), 0.3], [1.35, Math.PI / 2, 0], 0.27);
  motorbike(k, [east + 1.35, by(0, 1.5), 0.05], 1.2);
  person(k, [east + 0.95, by(0, 1.75), 0.05], 1.9, { top: "#2f4a6b", legs: "#2f4a6b", short: true, pose: "reach" });
  // A rickshaw in for repair, its bonnet towards the second door.
  k.place([east + 1.3, by(1, 1.75), 0.03], -Math.PI / 2 - 0.12, () => rickshawBody(k, { body: "#e2ab3a", canopy: "#26282d", parked: true }), 0.9);
  person(k, [east + 0.6, by(1, 0.55), 0.05], 0.5, { top: "#6d6458", legs: "#4a4f58", short: true });
  for (const [dy, c] of [[2.15, "#2f62a3"], [2.62, "#b3202a"]] as const) drum(k, [east + 0.32, by(1, dy), 0.05], c);
  // Welding bottles and a gate under construction at the third.
  for (const [dy, c] of [[0.22, "#2f7d5a"], [0.48, "#8f2b2b"]] as const) {
    k.lathe("paint", c, [east + 0.28, by(2, dy), 0.05], [[0, 0], [0.11, 0], [0.11, 0.82], [0.06, 0.93], [0.03, 0.95], [0.03, 1.02], [0, 1.02]], 12);
  }
  k.place([east + 0.2, by(2, 2.2), 0.05], [-0.18, 1.5, 0], () => {
    for (const z of [0, 0.62, 1.2]) k.box("metal", "#59626e", [-0.6, 0, z], [1.2, 0.04, 0.05], 0);
    for (let x = -0.6; x < 0.6; x += 0.17) k.box("metal", "#59626e", [x, 0.005, 0], [0.04, 0.03, 1.25], 0);
  });
  person(k, [east + 1.05, by(2, 1.5), 0.05], -1.5, { top: "#8a5a3b", legs: "#46505e", short: true, pose: "reach" });
  // Timber, a sawhorse and finished stools at the fourth.
  for (let j = 0; j < 6; j++) k.place([east + 0.25 + j * 0.05, by(3, 0.35), 0.05], [0.16, 0, 0], () => k.box("wood", k.vary("#c59a63"), [0, 0, 0], [0.04, 0.16, 1.45], 0));
  for (const y of [0.9, 1.7]) {
    for (const s of [-1, 1]) k.tube("wood", "#8a5f3e", [[east + 1.2 + s * 0.2, by(3, y), 0.05], [east + 1.2, by(3, y), 0.52]], 0.025, 4);
  }
  k.box("wood", "#c59a63", [east + 1.1, by(3, 0.65), 0.52], [0.2, 1.3, 0.05], 0);
  person(k, [east + 1.75, by(3, 1.3), 0.05], -1.5, { top: "#c9b48a", legs: "#ece5d6", pose: "reach" });
  for (const [x, y] of [[1.1, 2.0], [1.5, 2.1]]) {
    for (const [dx, dy] of [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]]) k.cyl("wood", "#8a5f3e", [east + x + dx, by(3, y) + dy, 0.05], 0.018, 0.32, { sides: 5 });
    k.box("wood", "#b98a56", [east + x - 0.15, by(3, y) - 0.15, 0.37], [0.3, 0.3, 0.04]);
  }

  // The alley behind, and a strip of green along the sea wall.
  for (const [y, t] of [[17.6, 0.2], [21.9, 0.6], [22.3, 0.1]]) crate(k, [28.95, y, 0.05], undefined, t);
  crate(k, [28.98, 17.7, 0.36], undefined, -0.2);
  for (const y of [19.4, 24.8]) drum(k, [28.8, y, 0.05], "#59626e");
  k.box("concrete", "#cabfad", [35.3, 16.7, 0], [0.5, 10.6, 0.16]);
  pad(k, "grass", "#ffffff", [35.36, 16.76], [0.38, 10.48], 0.165);
  tree(k, 35.0, 17.0, { scale: 0.85 });
  tree(k, 35.5, 22.3, { scale: 0.72, bloom: 0.4 });
  tree(k, 35.4, 26.7, { scale: 0.8 });
  tree(k, 28.6, 26.4, { scale: 0.75 });
  for (let i = 0; i < 40; i++) tuft(k, k.between(35.4, 35.72), k.between(16.8, 27.2), k.between(0.14, 0.24), 0.16);
  sign(k, "poster-2", [units[3].gx + 2.75, units[3].gy + units[3].d + 0.012, 1.3], { scale: 0.9 });
}

export function workshops(k: Kit) {
  units.forEach((_, i) => unit(k, i));
  rooftops(k);
  yard(k);
}
