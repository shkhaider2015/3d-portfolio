import type { Vec2 } from "@/lib/world";
import { arc, shade, type At, type Kit, type Paint } from "../kit";
import { printRect } from "../prints";
import { person } from "./people";
import { sign } from "./props";

/*
 * The auto-rickshaw. It faces south (+z in the world), its middle at the origin. The wheels
 * are separate so they can turn; `parked: true` builds them in.
 */

/** Hubs of the three wheels: one at the front, two at the back. */
export const wheels = [
  { hub: [0, 1.06, 0.24] as At, r: 0.24 },
  { hub: [-0.56, -0.74, 0.26] as At, r: 0.26 },
  { hub: [0.56, -0.74, 0.26] as At, r: 0.26 },
];

/** One wheel centred on the origin, its axle running east–west. */
export function rickshawWheel(k: Kit, r: number) {
  k.place([0, 0, 0], [0, 0, -Math.PI / 2], () => {
    const w = 0.17;
    const h = w / 2;
    k.lathe("matte", "#1b1d21", [0, 0, 0], [[r * 0.62, -h + 0.015], [r * 0.9, -h], [r, -h * 0.55], [r, h * 0.55], [r * 0.9, h], [r * 0.62, h - 0.015]], 22);
    // Tread blocks, so the turning shows.
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      k.place([Math.cos(a) * r, Math.sin(a) * r, 0], -a, () => k.box("matte", "#121317", [-0.012, -0.02, -h * 0.6], [0.02, 0.04, h * 1.2], 0));
    }
    for (const s of [-1, 1]) {
      const rim: Vec2[] = [[0, 0.045], [r * 0.2, 0.05], [r * 0.24, 0.02], [r * 0.52, 0.012], [r * 0.62, 0.05], [r * 0.66, 0.052]];
      if (s > 0) k.lathe("paint", "#e9e4d8", [0, 0, 0.01], rim.slice().reverse(), 22);
      else k.place([0, 0, -0.01], [Math.PI, 0, 0], () => k.lathe("paint", "#e9e4d8", [0, 0, 0], rim.slice().reverse(), 22));
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        k.box("paint", "#8b9096", [Math.cos(a) * r * 0.36 - 0.014, Math.sin(a) * r * 0.36 - 0.014, s > 0 ? 0.02 : -0.045], [0.028, 0.028, 0.025], 0);
      }
    }
  });
}

/** A side-on outline in [south, up], cut from board `depth` thick, its west face at `x`. */
const flank = (k: Kit, surface: "paint" | "matte" | "gloss", color: Paint, x: number, outline: readonly Vec2[], depth: number, bevel = 0) =>
  k.cutout(surface, color, [x, 0, 0], outline.map(([y, z]): Vec2 => [-y, z]), depth, { turn: Math.PI / 2, bevel });

export function rickshawBody(k: Kit, { body, canopy, driver = false, parked = false }: { body: string; canopy: string; driver?: boolean; parked?: boolean }) {
  const yellow = "#f6c445";
  const chrome = "#d3d8dc";
  const dark = shade(body, 0.55);

  // Floor, engine cover and passenger tub.
  k.box("matte", "#26282d", [-0.5, -1.12, 0.3], [1.0, 1.75, 0.07]);
  k.box("matte", "#2f3238", [-0.32, -1.16, 0.16], [0.64, 0.5, 0.16]);
  for (const s of [-1, 1]) {
    const x = s > 0 ? 0.48 : -0.54;
    flank(k, "paint", body, x, [[-1.2, 0.4], [-1.12, 0.31], [-0.24, 0.31], [-0.24, 0.86], [-0.36, 0.97], [-1.2, 1.0]], 0.06, 0.012);
    flank(k, "paint", body, x, [[-0.3, 0.31], [0.66, 0.31], [0.66, 0.5], [0.5, 0.46], [-0.3, 0.44]], 0.06, 0.012);
    // Yellow band, painted panel and a chrome strip.
    const out = s > 0 ? 0.543 : -0.557;
    flank(k, "paint", yellow, out, [[-1.2, 0.9], [-0.33, 0.89], [-0.36, 0.97], [-1.2, 1.0]], 0.014);
    const face = s > 0 ? 0.56 : -0.56;
    const [a, b] = s > 0 ? [-0.32, -1.16] : [-1.16, -0.32];
    k.quad("print", "#ffffff", [[face, a, 0.875], [face, b, 0.875], [face, b, 0.6], [face, a, 0.6]], printRect("truck-side"));
    k.box("metal", chrome, [s > 0 ? 0.54 : -0.558, -1.18, 0.565], [0.018, 1.8, 0.022], 0);
    // Wheel arch and mud flap.
    flank(k, "matte", "#17191d", s > 0 ? 0.541 : -0.551, arc(-0.74, 0.31, 0.32, 0, Math.PI, 12), 0.012);
    k.box("matte", "#17191d", [s > 0 ? 0.46 : -0.62, -1.12, 0.12], [0.16, 0.02, 0.24], 0);
    k.cyl("paint", "#e63946", [s * 0.54, -1.125, 0.2], 0.035, 0.002, { sides: 8 });
    // Grab rail beside the opening.
    k.tube("metal", chrome, [[s * 0.52, -0.3, 0.96], [s * 0.53, -0.3, 1.3], [s * 0.53, -0.3, 1.64]], 0.018, 6);
    k.tube("metal", chrome, [[s * 0.52, -1.12, 0.98], [s * 0.53, -1.12, 1.66]], 0.018, 6);
  }

  // The nose: a cowl curving round from one side to the other.
  const cowl = (u: number, v: number, lift = 0): At => {
    const a = Math.PI * (1 - u);
    const wide = 0.53 - 0.13 * v ** 1.6;
    const deep = 0.52 + 0.08 * Math.sin(v * 2.2) - 0.1 * v;
    const pow = (c: number) => Math.sign(c) * Math.abs(c) ** 0.72; // squarer than an ellipse
    return [pow(Math.cos(a)) * (wide + lift), 0.56 + Math.sin(a) ** 0.9 * (deep + lift), 1.0 - v * 0.66];
  };
  k.sheet("paint", body, (u, v) => cowl(u, v), 20, 8);
  k.sheet("paint", yellow, (u, v) => cowl(u, 0.02 + v * 0.13, 0.006), 20, 1);
  k.sheet("paint", dark, (u, v) => cowl(u, 0.84 + v * 0.16, 0.008), 20, 1);
  // Dashboard closing the top of the cowl
  k.sheet("paint", dark, (u, v) => {
    const [x, y, z] = cowl(u, 0);
    return [x * v, 0.5 + (y - 0.5) * v, z + 0.012 * (1 - v)];
  }, 20, 1);
  // Headlight with a chrome bezel, indicators, badge and plate.
  k.place([0, 1.1, 0.76], [Math.PI / 2 - 0.05, 0, 0], () => {
    k.lathe("metal", chrome, [0, 0, 0], [[0, 0], [0.135, 0], [0.145, 0.035], [0.13, 0.05], [0.115, 0.04]], 18);
    k.lathe("glow", "#fff4d0", [0, 0, 0.03], [[0.118, 0], [0.07, 0.03], [0, 0.04]], 16);
  });
  for (const s of [-1, 1]) {
    const [x, y, z] = cowl(s > 0 ? 0.8 : 0.2, 0.34, 0.01);
    k.ball("gloss", "#f08a24", [x, y, z], 0.045, 8);
  }
  k.quad("print", "#ffffff", [[-0.17, 1.139, 0.55], [0.17, 1.139, 0.55], [0.17, 1.132, 0.45], [-0.17, 1.132, 0.45]], printRect("plate"));
  k.tube("metal", chrome, [[-0.42, 0.92, 0.42], [-0.3, 1.12, 0.4], [0, 1.2, 0.39], [0.3, 1.12, 0.4], [0.42, 0.92, 0.42]], 0.022, 6);

  // Front fork and mudguard.
  for (const x of [-0.12, 0.12]) k.tube("metal", "#5c6168", [[x, 1.06, 0.24], [x * 0.9, 0.98, 0.46]], 0.022, 6);
  k.sheet("paint", yellow, (u, v) => {
    const a = 0.35 + v * 2.4;
    return [-0.115 + u * 0.23, 1.06 - Math.cos(a) * 0.29, 0.24 + Math.sin(a) * 0.29];
  }, 1, 9);

  // Windscreen, wiper and mirrors.
  const pane: [At, At, At, At] = [[-0.47, 0.6, 1.66], [0.47, 0.6, 1.66], [0.5, 0.74, 1.02], [-0.5, 0.74, 1.02]];
  k.quad("clear", "#bfe3ea", pane);
  k.tube("paint", "#1f2126", [...pane, pane[0]], 0.026, 6);
  k.tube("matte", "#1f2126", [[0.05, 0.752, 1.03], [0.24, 0.7, 1.3]], 0.009, 3);
  for (const s of [-1, 1]) {
    k.tube("metal", chrome, [[s * 0.5, 0.7, 1.12], [s * 0.64, 0.74, 1.2]], 0.01, 4);
    k.box("metal", chrome, [s * 0.66 - 0.05, 0.725, 1.15], [0.1, 0.025, 0.15], 0.01);
  }
  k.quad("print", "#ffffff", [[-0.45, 0.606, 1.65], [0.45, 0.606, 1.65], [0.45, 0.634, 1.52], [-0.45, 0.634, 1.52]], printRect("visor"));

  // Canopy: a rounded vinyl roof, with side curtains and a back panel at the rear.
  const [back, front] = [-1.24, 0.74];
  const roof = (u: number, v: number, lift = 0): At => {
    const x = 2 * u - 1;
    const y = back + (front - back) * v;
    const roll = Math.max(0, 1 - v / 0.12) ** 2 * 0.12 + Math.max(0, (v - 0.94) / 0.06) ** 2 * 0.04;
    return [x * (0.6 + lift), y, 1.63 + (0.32 - roll) * (1 - Math.abs(x) ** 3.2) + lift];
  };
  k.sheet("fabric", canopy, (u, v) => roof(u, v), 14, 16);
  for (const [v, c] of [[0.3, "#e63946"], [0.48, "#2a9d8f"], [0.66, "#e9c46a"]] as const) k.sheet("fabric", c, (u, t) => roof(0.06 + u * 0.88, v + t * 0.11, 0.006), 12, 1);
  for (const v of [0.02, 0.24, 0.84, 0.99]) k.tube("paint", yellow, Array.from({ length: 11 }, (_, i) => roof(i / 10, v, 0.004)), 0.012, 4);
  for (const s of [0, 1]) k.tube("paint", yellow, [0, 0.33, 0.66, 1].map((v) => roof(s, v, 0.004)), 0.016, 5);
  for (const s of [-1, 1]) {
    const x = s * 0.575;
    k.sheet("fabric", canopy, (u, v) => [x, s > 0 ? -0.62 - u * 0.6 : -1.22 + u * 0.6, 1.66 - v * 0.67], 2, 2);
  }
  k.sheet("fabric", canopy, (u, v) => [0.57 - u * 1.14, -1.235 + 0.015 * v, 1.7 - v * 0.7], 6, 3);
  k.quad("clear", "#bfe3ea", [[0.27, -1.245, 1.52], [-0.27, -1.245, 1.52], [-0.27, -1.24, 1.24], [0.27, -1.24, 1.24]]);
  k.tube("paint", yellow, [[0.29, -1.25, 1.54], [-0.29, -1.25, 1.54], [-0.29, -1.245, 1.22], [0.29, -1.245, 1.22], [0.29, -1.25, 1.54]], 0.014, 4);
  // Tailboard with the painted panel, lamps, bumper and exhaust.
  k.box("paint", body, [-0.53, -1.225, 0.36], [1.06, 0.06, 0.65]);
  sign(k, "truck-back", [0, -1.232, 0.69], { turn: Math.PI, scale: 0.92 });
  for (const s of [-1, 1]) {
    k.box("gloss", "#c22b30", [s * 0.49 - 0.035, -1.25, 0.72], [0.07, 0.03, 0.12]);
    k.box("gloss", "#f08a24", [s * 0.49 - 0.035, -1.25, 0.61], [0.07, 0.03, 0.08]);
  }
  k.tube("metal", chrome, [[-0.52, -1.24, 0.36], [-0.44, -1.31, 0.35], [0.44, -1.31, 0.35], [0.52, -1.24, 0.36]], 0.024, 6);
  k.rod("metal", "#7b8288", [0.24, -1.36, 0.24], "y", 0.03, 0.3, { sides: 8 });

  // Tassels in truck-art colours along the edge of the roof.
  const tassels = ["#e63946", "#f6c445", "#2a9d8f", "#e76f9a", "#f4f0e4"];
  let t = 0;
  const tassel = ([x, y, z]: At) => {
    k.cyl("fabric", tassels[t++ % tassels.length], [x, y, z - 0.095], 0.022, 0.09, { top: 0.008, sides: 5 });
  };
  for (const u of [0, 1]) for (let i = 0; i < 13; i++) tassel(roof(u, 0.36 + (i * 0.62) / 12, 0.012));
  for (let i = 0; i < 9; i++) tassel([-0.48 + i * 0.12, 0.755, 1.66]);

  // Seats, handlebar and a string of beads.
  k.box("fabric", "#9c2430", [-0.46, -1.08, 0.56], [0.92, 0.5, 0.16], 0.04);
  k.box("fabric", "#9c2430", [-0.46, -1.16, 0.68], [0.92, 0.12, 0.5], 0.04);
  k.box("fabric", yellow, [-0.46, -0.6, 0.6], [0.92, 0.03, 0.05], 0);
  k.box("fabric", "#26282d", [-0.2, -0.16, 0.5], [0.4, 0.34, 0.12], 0.03);
  k.box("metal", "#33363c", [-0.12, -0.08, 0.36], [0.24, 0.18, 0.15], 0);
  k.tube("metal", chrome, [[0, 0.66, 0.6], [0, 0.52, 1.02]], 0.024, 6);
  k.tube("metal", chrome, [[-0.27, 0.42, 1.04], [-0.12, 0.52, 1.03], [0.12, 0.52, 1.03], [0.27, 0.42, 1.04]], 0.016, 6);
  for (const s of [-1, 1]) k.rod("matte", "#1b1d21", [s * 0.27, 0.36, 1.035], "y", 0.024, 0.1, { sides: 7 });
  if (driver) person(k, [0, -0.02, 0.28], 0, { top: "#c9b48a", legs: "#c9b48a", cap: "#f1ece0", pose: "sit", scale: 1.08 });

  if (parked) for (const { hub, r } of wheels) k.place(hub, 0, () => rickshawWheel(k, r));
}
