import { officeTowers } from "@/lib/world";
import type { At, Kit } from "../kit";
import { Face, facade, type Dress } from "./facade";
import { pad } from "./ground";
import { flowerBed, hedge, tree } from "./plants";
import { aerial, airHandler, bench, bulbs, cafeTable, dish, parasol, pot, sign, solarPanel, stairHead, waterTank } from "./props";
import { car } from "./vehicles";

/* The business district: one tower per company, with parking, a garden and busy rooftops. */

/** A lattice mast with a red warning light on top. */
function mast(k: Kit, [gx, gy, z]: At, height: number, base = 0.24) {
  const steel = "#c9502f";
  const corner = (t: number, i: number): At => {
    const r = base * (1 - t) + 0.045 * t;
    return [gx + (i === 0 || i === 3 ? -r : r), gy + (i < 2 ? -r : r), z + height * t];
  };
  const steps = Math.max(4, Math.round(height / 0.42));
  for (let i = 0; i < 4; i++) k.tube("metal", steel, [corner(0, i), corner(1, i)], 0.02, 5);
  for (let s = 0; s < steps; s++) {
    const [a, b] = [s / steps, (s + 1) / steps];
    const paint = Math.floor(s / 2) % 2 ? "#e9e4da" : steel;
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      k.tube("metal", paint, s % 2 ? [corner(a, i), corner(b, j)] : [corner(a, j), corner(b, i)], 0.011, 3);
      k.tube("metal", paint, [corner(b, i), corner(b, j)], 0.011, 3);
    }
  }
  for (const [t, turn] of [[0.55, 0.4], [0.72, 2.2]]) {
    k.place([gx, gy, z + height * t], turn, () => k.rod("paint", "#e4e2dc", [0, 0.14, 0], "y", 0.16, 0.07, { sides: 14, top: 0.13 }));
  }
  k.cyl("metal", "#9aa1a8", [gx, gy, z + height], 0.015, 0.35, { sides: 5 });
  k.ball("glow", "#ff4a3a", [gx, gy, z + height + 0.38], 0.05, 8);
  k.halo([gx, gy, z + height + 0.38], 1.3, "#ff4433");
}

/** The big "Karachi" board on the Sky Electric office, on steel legs with floodlights. */
function billboard(k: Kit, [gx, gy, z]: At) {
  const [w, h, up] = [2.7, 1.05, 0.5];
  k.box("metal", "#39414b", [gx - w / 2 - 0.07, gy - 0.09, z + up - 0.07], [w + 0.14, 0.09, h + 0.14]);
  sign(k, "karachi", [gx, gy + 0.006, z + up + h / 2], { lit: true });
  for (const x of [-1.05, 0, 1.05]) {
    k.box("metal", "#59626e", [gx + x - 0.03, gy - 0.15, z], [0.06, 0.06, up + h * 0.8], 0);
    k.tube("metal", "#59626e", [[gx + x, gy - 0.12, z + up + h * 0.7], [gx + x, gy - 0.75, z]], 0.024, 5);
  }
  for (const x of [-0.9, 0.9]) {
    k.tube("metal", "#59626e", [[gx + x, gy, z + up - 0.05], [gx + x, gy + 0.36, z + up - 0.12]], 0.016, 4);
    k.box("paint", "#2c323c", [gx + x - 0.08, gy + 0.3, z + up - 0.12], [0.16, 0.1, 0.07]);
  }
}

function rooftops(k: Kit) {
  const deck = 0.035;
  // KamelPay
  let z = 15 + deck;
  waterTank(k, [2.2, 2.2, z]);
  waterTank(k, [2.2, 3.0, z], "#2f62a3");
  mast(k, [3.5, 3.5, z], 2.5);
  airHandler(k, [4.6, 2.35, z]);
  airHandler(k, [4.6, 3.45, z]);
  stairHead(k, [2.5, 4.5, z], "#b9c6d6");
  // BCDApps
  z = 11 + deck;
  airHandler(k, [9.2, 2.6, z], [1.2, 1, 0.6]);
  waterTank(k, [10.6, 4.2, z]);
  stairHead(k, [10.6, 2.45, z], "#aeb7c9");
  dish(k, [8.75, 4.2, z], 0.36);
  // Abtach
  z = 8 + deck;
  waterTank(k, [4.2, 10.6, z], "#2f62a3");
  airHandler(k, [2.6, 9.3, z], [0.95, 1.1, 0.5]);
  stairHead(k, [4.05, 9.1, z], "#c9bca6");
  dish(k, [2.4, 10.8, z]);
  // Sky Electric
  z = 6 + deck;
  billboard(k, [9.75, 9, z]);
  waterTank(k, [10.75, 10.7, z]);
  solarPanel(k, [9.2, 10.55, z], 1.6, 0.95);
  // Freelance: a roof terrace.
  z = 4 + deck;
  waterTank(k, [13.35, 4.55, z]);
  aerial(k, [14.75, 4.5, z]);
  parasol(k, [14.3, 5.65, z], "#e63946", { r: 0.62, height: 1.05, lean: 0 });
  cafeTable(k, [14.3, 5.65, z], "#2a9d8f", 0.5);
  for (const gx of [13.15, 13.45]) {
    pot(k, [gx, 6.0, z], 0.1);
    k.ball("matte", k.vary("#4d7f3b"), [gx, 6.0, z + 0.24], [0.13, 0.13, 0.13], 7);
  }
  bulbs(k, [13.0, 6.2, z + 0.95], [15.0, 6.2, z + 0.95], 7, 0.12);
  for (const gx of [13.0, 15.0]) k.cyl("metal", "#59626e", [gx, 6.2, z], 0.018, 0.98, { sides: 5 });
}

/** A low concrete planter with a clipped hedge. */
function planter(k: Kit, [gx, gy]: readonly [number, number], [w, d]: readonly [number, number]) {
  k.box("concrete", "#cabfad", [gx, gy, 0], [w, d, 0.3]);
  hedge(k, [gx + 0.05, gy + 0.05, 0.26], [w - 0.1, d - 0.1, 0.3]);
}

function grounds(k: Kit) {
  // Parking lane from the road up between the towers.
  pad(k, "asphalt", "#64666c", [5.95, 0.4], [1.75, 13.1], 0.056);
  for (const gy of [1.0, 3.8, 6.6, 9.4, 12.2]) pad(k, "asphalt", "#d8d3c6", [5.98, gy], [1.69, 0.07], 0.06);
  car(k, [6.82, 2.4, 0.055], Math.PI / 2, "#d9dbd8");
  car(k, [6.8, 5.25, 0.055], -Math.PI / 2, "#a92531");
  car(k, [6.85, 10.8, 0.055], Math.PI / 2, "#31506f");
  // Paths to the front doors.
  pad(k, "pavers", "#c99a7d", [2.2, 5.5], [2.6, 2.4], 0.056);
  pad(k, "pavers", "#c99a7d", [2.4, 11.5], [1.7, 2.0], 0.056);
  pad(k, "pavers", "#c99a7d", [8.6, 11.5], [2.3, 2.0], 0.056);
  pad(k, "pavers", "#c99a7d", [8.6, 5.0], [2.3, 1.6], 0.056);
  for (const gx of [1.5, 4.95]) planter(k, [gx, 5.72], [0.7, 0.42]);
  for (const gx of [7.95, 11.0]) planter(k, [gx, 5.2], [0.55, 0.42]);
  for (const gx of [1.5, 4.2]) planter(k, [gx, 11.75], [0.8, 0.42]);
  for (const gx of [7.95, 11.05]) planter(k, [gx, 11.75], [0.5, 0.42]);

  // A small garden by the main road.
  const [gx, gy, w, d] = [12.2, 7.2, 3.15, 6.15];
  k.box("concrete", "#cabfad", [gx, gy, 0], [w, d, 0.12]);
  pad(k, "grass", "#ffffff", [gx + 0.1, gy + 0.1], [w - 0.2, d - 0.2], 0.125);
  pad(k, "slabs", "#d6c8ae", [gx + 1.25, gy + 0.1], [0.65, d - 0.2], 0.13);
  hedge(k, [gx + 0.12, gy + 0.12, 0.12], [1.1, 0.3, 0.36]);
  hedge(k, [gx + 1.95, gy + 0.12, 0.12], [1.05, 0.3, 0.36]);
  hedge(k, [gx + 2.72, gy + 0.5, 0.12], [0.3, d - 0.65, 0.36]);
  flowerBed(k, [gx + 0.15, gy + 2.3, 0.12], [0.9, 0.45], ["#e63946", "#f4a261", "#f5efe6"]);
  flowerBed(k, [gx + 0.15, gy + 4.6, 0.12], [0.9, 0.4], ["#e9c46a", "#e76f9a"]);
  bench(k, [gx + 2.3, gy + 2.6, 0.13], -Math.PI / 2);
  bench(k, [gx + 2.3, gy + 4.4, 0.13], -Math.PI / 2);
  tree(k, 13.0, 12.3);
  tree(k, 12.9, 8.6, { scale: 0.9 });
  tree(k, 14.8, 11.2, { scale: 0.85 });
  tree(k, 5.55, 12.7, { scale: 0.95 });
  tree(k, 13.6, 1.4);
  tree(k, 0.75, 6.9, { scale: 0.85 });
  tree(k, 11.9, 0.9, { scale: 0.8 });
}

export function offices(k: Kit) {
  for (const t of officeTowers) facade(k, t, looks[t.id]);
  const studio = officeTowers.find((t) => t.id === "freelance");
  if (studio) new Face(k, studio, "s").print("freelance", [studio.w / 2, 3.3, 0.02], { surface: "lightbox" });
  rooftops(k);
  grounds(k);
}

const looks: Record<string, Dress> = {
  kamelpay: { trim: "#dfe6ec", walls: "paint", coolers: false },
  bcdapps: { trim: "#d5dae3" },
  abtach: { trim: "#e8dcc4", sash: "#4a3a2c" },
  "sky-electric-office": { trim: "#f3ead6", bands: true },
  freelance: { trim: "#fbeee0", sash: "#20313f" },
};
