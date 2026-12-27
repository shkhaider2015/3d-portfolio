import { projectBuildings, type BlockSpec, type Vec2 } from "@/lib/world";
import { arc, shade, type At, type Kit } from "../kit";
import type { PrintName } from "../prints";
import { Face, facade, trimmings, type Dress } from "./facade";
import { pad } from "./ground";
import { flowerBed, hedge, tree } from "./plants";
import { aerial, airHandler, bulbs, cafeTable, clothesline, crate, dish, parasol, pot, rebar, sign, solarPanel, stairHead, star, waterTank } from "./props";
import { car, motorbike } from "./vehicles";

/*
 * The project district. Every entry in `projectBuildings` gets a dressed building; `features`
 * adds what makes a project's own building special: rooftop objects, signs, or a different
 * building altogether.
 */

interface Feature {
  look?: Dress;
  /** Replaces the standard building. */
  body?: (k: Kit, b: BlockSpec) => void;
  /** Drawn on top of the building; `roof` is the height of its roof deck. */
  extra?: (k: Kit, b: BlockSpec, roof: number) => void;
}

/** A corner-rounded rectangle for `Kit.cutout`: `w` wide, centred, standing on 0. */
function rounded(w: number, h: number, r: number, steps = 5): Vec2[] {
  const x = w / 2 - r;
  return [
    ...arc(x, r, r, -Math.PI / 2, 0, steps),
    ...arc(x, h - r, r, 0, Math.PI / 2, steps),
    ...arc(-x, h - r, r, Math.PI / 2, Math.PI, steps),
    ...arc(-x, r, r, Math.PI, Math.PI * 1.5, steps),
  ];
}

const nameplate = (k: Kit, b: BlockSpec, name: PrintName, v: number, scale = 1) =>
  new Face(k, b, "s").print(name, [b.w / 2, v, 0.06], { surface: "lightbox", scale });

/* ---------------- Building site (GigoShift) ---------------- */

/** A small tower crane with a load on its hook. The jib points east. */
function crane(k: Kit, [gx, gy, z]: At, height: number, reach: number) {
  const steel = "#e0a526";
  const r = 0.11;
  const post = (x: number, y: number, a: number, b: number) => k.tube("metal", steel, [[gx + x, gy + y, a], [gx + x, gy + y, b]], 0.018, 4);
  k.box("concrete", "#a9a094", [gx - 0.3, gy - 0.3, z], [0.6, 0.6, 0.14]);
  for (const x of [-r, r]) for (const y of [-r, r]) post(x, y, z + 0.1, z + height);
  const bays = Math.round(height / 0.24);
  for (let i = 0; i < bays; i++) {
    const [a, b] = [z + 0.14 + (i * (height - 0.14)) / bays, z + 0.14 + ((i + 1) * (height - 0.14)) / bays];
    const s = i % 2 ? 1 : -1;
    for (const e of [-r, r]) {
      k.tube("metal", steel, [[gx - r * s, gy + e, a], [gx + r * s, gy + e, b]], 0.01, 3);
      k.tube("metal", steel, [[gx + e, gy + r * s, a], [gx + e, gy - r * s, b]], 0.01, 3);
    }
  }
  const top = z + height;
  // Cab, jib, counterweight and stays.
  k.box("paint", "#e9e4da", [gx - 0.16, gy + 0.1, top - 0.02], [0.32, 0.26, 0.32]);
  k.quad("gloss", "#25323f", [[gx - 0.13, gy + 0.366, top + 0.27], [gx + 0.13, gy + 0.366, top + 0.27], [gx + 0.13, gy + 0.366, top + 0.07], [gx - 0.13, gy + 0.366, top + 0.07]]);
  k.quad("gloss", "#25323f", [[gx + 0.166, gy + 0.33, top + 0.27], [gx + 0.166, gy + 0.13, top + 0.27], [gx + 0.166, gy + 0.13, top + 0.07], [gx + 0.166, gy + 0.33, top + 0.07]]);
  const peak: At = [gx, gy, top + 0.75];
  const [from, to] = [gx - 1.05, gx + reach];
  for (const y of [-0.08, 0.08]) k.tube("metal", steel, [[from, gy + y, top], [to, gy + y, top]], 0.016, 4);
  k.tube("metal", steel, [[gx + 0.1, gy, top + 0.17], [to - 0.12, gy, top + 0.17]], 0.014, 4);
  const n = Math.round((to - gx) / 0.2);
  for (let i = 0; i < n; i++) {
    const [a, b] = [gx + 0.1 + (i * (to - gx - 0.22)) / n, gx + 0.1 + ((i + 1) * (to - gx - 0.22)) / n];
    for (const y of [-0.08, 0.08]) k.tube("metal", steel, i % 2 ? [[a, gy + y, top], [b, gy, top + 0.17]] : [[a, gy, top + 0.17], [b, gy + y, top]], 0.008, 3);
  }
  for (const x of [-r, r]) k.tube("metal", steel, [[gx + x, gy, top], peak], 0.016, 4);
  k.tube("metal", "#5d646b", [peak, [to - 0.5, gy, top + 0.17]], 0.007, 3);
  k.tube("metal", "#5d646b", [peak, [from + 0.15, gy, top + 0.02]], 0.007, 3);
  k.box("concrete", "#8f887d", [from, gy - 0.13, top - 0.28], [0.32, 0.26, 0.3]);
  // Trolley, cable, hook and a pallet of bricks.
  const hook = to - 0.75;
  k.box("paint", "#5d646b", [hook - 0.08, gy - 0.1, top - 0.06], [0.16, 0.2, 0.05]);
  const load = top - 1.25;
  k.tube("metal", "#33383f", [[hook, gy, top - 0.06], [hook, gy, load + 0.42]], 0.008, 3);
  for (const [dx, dy] of [[-0.16, -0.12], [0.16, -0.12], [-0.16, 0.12], [0.16, 0.12]]) k.tube("metal", "#33383f", [[hook, gy, load + 0.42], [hook + dx, gy + dy, load + 0.18]], 0.006, 3);
  k.box("wood", "#a5794a", [hook - 0.2, gy - 0.15, load - 0.05], [0.4, 0.3, 0.05], 0);
  k.box("brick", "#ffffff", [hook - 0.17, gy - 0.12, load], [0.34, 0.24, 0.18], 0);
  k.ball("glow", "#ff4a3a", [gx, gy, top + 0.79], 0.035, 6);
  k.halo([gx, gy, top + 0.79], 0.8, "#ff4433");
}

/** The top floor still going up: bare columns, a slab edge and shuttering. */
function buildingSite(k: Kit, b: BlockSpec, z: number) {
  for (const [x, y] of [[0.35, 2.6], [b.w - 0.35, 0.35], [b.w - 0.35, 2.6], [b.w / 2 + 0.2, 2.6]]) rebar(k, [b.gx + x, b.gy + y, z], 0.55);
  crane(k, [b.gx + 0.75, b.gy + 0.75, z], 2.35, 2.9);
  for (let i = 0; i < 5; i++) k.box("wood", k.vary("#c0935c"), [b.gx + 1.55, b.gy + 1.7 + k.between(-0.02, 0.02), z + i * 0.045], [1.05, 0.36, 0.04], 0);
  k.box("brick", "#ffffff", [b.gx + 2.8, b.gy + 1.15, z], [0.5, 0.36, 0.3], 0);
  // Cement mixer
  const [mx, my] = [b.gx + 1.75, b.gy + 1.05];
  for (const x of [-0.16, 0.16]) k.tube("metal", "#5d646b", [[mx + x, my - 0.12, z], [mx + x, my, z + 0.26], [mx + x, my + 0.12, z]], 0.014, 4);
  k.place([mx, my, z + 0.28], [0, 0, 0.7], () => k.lathe("paint", "#d9722e", [0, 0, -0.17], [[0, 0], [0.12, 0.02], [0.18, 0.14], [0.17, 0.2], [0.1, 0.36], [0.085, 0.36], [0.14, 0.18]], 12));
}

/* ---------------- Film studio (Stunt Listing) ---------------- */

function hangar(k: Kit, b: BlockSpec) {
  const { gx, gy, w, d, h, color } = b;
  const rise = 1.2;
  const curve = (a: number, r = 1): Vec2 => [Math.cos(a) * (d / 2 + 0.1) * r, Math.sin(a) * rise * r];
  k.box("concrete", "#7d7a75", [gx - 0.08, gy - 0.08, 0], [w + 0.16, d + 0.16, 0.24]);
  k.box("corrugated", shade(color, 1.35), [gx, gy, 0.24], [w, d, h - 0.24], 0);
  // Gable ends and arched roof with ribs.
  const gable = Array.from({ length: 17 }, (_, i) => curve((i / 16) * Math.PI, 0.965));
  k.cutout("corrugated", shade(color, 1.35), [gx + w - 0.06, gy + d / 2, h], gable, 0.06, { turn: Math.PI / 2 });
  k.cutout("corrugated", shade(color, 1.35), [gx + 0.06, gy + d / 2, h], gable, 0.06, { turn: -Math.PI / 2 });
  const roof = (u: number, v: number, lift = 0): At => {
    const [y, z] = curve(Math.PI * (1 - v), 1 + lift);
    return [gx - 0.12 + u * (w + 0.24), gy + d / 2 + y, h + z];
  };
  k.sheet("corrugated", "#93a3b8", (u, v) => roof(u, v), 6, 22);
  for (let i = 0; i <= 5; i++) k.tube("paint", "#5a6679", Array.from({ length: 17 }, (_, j) => roof(i / 5, j / 16, 0.012)), 0.035, 5);
  // Skylights, lit from inside at night, and turbine vents along the ridge.
  for (const u of [0.1, 0.5, 0.9]) {
    const s = 0.075;
    k.sheet("glass", "#ffffff", (a, t) => roof(u - s + a * 2 * s, 0.66 + t * 0.15, 0.02), 1, 3, { uv: [0.02, 0.98, 0.1, 0.9] });
  }
  for (const x of [0.3, 0.7]) {
    const [vx, vy] = [gx + w * x, gy + d / 2];
    k.cyl("metal", "#b8bfc6", [vx, vy, h + rise - 0.02], 0.08, 0.14, { sides: 10 });
    k.ball("metal", "#d3d9de", [vx, vy, h + rise + 0.22], [0.15, 0.15, 0.12], 12);
  }

  const s = new Face(k, b, "s");
  // Sliding doors on a track, one of them left ajar.
  const [door, dw, dh] = [w / 2, 2.3, 2.1];
  s.box("matte", "#12141a", [door - dw / 2, 0.02], [dw, dh, 0.02], 0);
  for (const [u, tilt] of [[door - dw / 2 - 0.22, 0.09], [door + 0.06, 0.05]]) {
    s.box("corrugated", "#51607a", [u, 0.04, tilt], [dw / 2, dh, 0.05], 0);
    for (const v of [0.04, dh - 0.02]) s.box("paint", "#3a465b", [u, v, tilt + 0.04], [dw / 2, 0.08, 0.025], 0);
    for (const x of [u, u + dw / 2 - 0.08]) s.box("paint", "#3a465b", [x, 0.04, tilt + 0.04], [0.08, dh, 0.025], 0);
    k.tube("paint", "#3a465b", [s.at(u + 0.05, 0.1, tilt + 0.06), s.at(u + dw / 2 - 0.05, dh - 0.02, tilt + 0.06)], 0.02, 4);
  }
  s.box("metal", "#8a929b", [door - dw / 2 - 0.4, dh + 0.06, 0.04], [dw + 0.8, 0.09, 0.12], 0);
  s.print("studio", [door, 2.8, 0.05], { surface: "lightbox" });
  // Red "recording" lamp and a flood over the door.
  s.box("paint", "#2c323c", [door + dw / 2 + 0.3, 1.72], [0.16, 0.12, 0.08]);
  const [lx, ly] = s.at(door + dw / 2 + 0.38, 0, 0.1);
  k.ball("glow", "#ff4a3a", [lx, ly, 1.9], 0.06, 8);
  k.halo([lx, ly, 1.9], 0.8, "#ff3b30");
  k.pool([gx + w / 2, gy + d + 0.3], 1.7, "#ffc27a");

  const e = new Face(k, b, "e");
  e.box("paint", "#20222e", [d / 2 - 0.62, 1.42], [1.24, 1.12, 0.05]);
  e.print("clapper", [d / 2, 1.98, 0.056], { scale: 1.2 });
  // The clap stick, raised.
  k.place(e.at(d / 2 - 0.6, 2.56, 0.02), [0, Math.PI / 2, 0], () => {
    k.place([0, 0, 0], [0, 0, 0.2], () => {
      for (let i = 0; i < 6; i++) k.box("paint", i % 2 ? "#20222e" : "#f5efe6", [i * 0.2, 0, 0], [0.2, 0.05, 0.14], 0);
    });
  });
  for (const u of [0.55, d - 0.95]) {
    e.glass([u, 1.0, 0.012], [0.4, 0.5], u < 1, 3);
    for (const [x, y, bw, bh] of [[u - 0.04, 0.96, 0.48, 0.05], [u - 0.04, 1.49, 0.48, 0.05], [u - 0.04, 1.0, 0.05, 0.5], [u + 0.39, 1.0, 0.05, 0.5]]) e.box("paint", "#3a465b", [x, y], [bw, bh, 0.045], 0);
  }

  // On location beside the hangar: a film light, a camera and the director's chair.
  const stand = (x: number, y: number, z: number, height: number) => {
    for (let i = 0; i < 3; i++) k.tube("metal", "#30343b", [[x, y, z + height], [x + Math.cos(i * 2.1) * height * 0.26, y + Math.sin(i * 2.1) * height * 0.26, z]], 0.014, 4);
  };
  stand(24.25, 10.8, 0.05, 1.15);
  k.place([24.25, 10.8, 1.3], [0.35, 0.5, 0], () => {
    k.box("paint", "#24272d", [-0.17, -0.13, -0.15], [0.34, 0.2, 0.3]);
    k.box("glow", "#fff2d4", [-0.13, 0.071, -0.11], [0.26, 0.012, 0.22], 0);
    k.quad("paint", "#24272d", [[-0.17, 0.07, 0.15], [0.17, 0.07, 0.15], [0.22, 0.25, 0.27], [-0.22, 0.25, 0.27]]);
  });
  k.halo([24.3, 10.92, 1.27], 1.5, "#ffe7bd");
  k.pool([24.6, 11.7], 1.6, "#ffe2b8");
  stand(24.3, 12.7, 0.05, 0.75);
  k.place([24.3, 12.7, 0.88], 2.6, () => {
    k.box("paint", "#24272d", [-0.1, -0.2, -0.1], [0.2, 0.36, 0.2]);
    k.rod("paint", "#15171b", [0, 0.16, 0], "y", 0.07, 0.15, { sides: 12, top: 0.085 });
    for (const y of [-0.12, 0.08]) k.rod("paint", "#30343b", [-0.03, y, 0.18], "x", 0.1, 0.06, { sides: 14 });
  });
  k.place([24.8, 12.3, 0.05], 2.4, () => {
    for (const x of [-0.17, 0.17]) {
      k.tube("wood", "#7a5134", [[x, -0.15, 0], [x, 0.15, 0.34]], 0.017, 4);
      k.tube("wood", "#7a5134", [[x, 0.15, 0], [x, -0.15, 0.34]], 0.017, 4);
      k.tube("wood", "#7a5134", [[x, -0.15, 0.34], [x, -0.17, 0.72]], 0.017, 4);
    }
    k.box("fabric", "#b3202a", [-0.17, -0.15, 0.33], [0.34, 0.3, 0.02], 0);
    k.box("fabric", "#b3202a", [-0.17, -0.18, 0.54], [0.34, 0.015, 0.17], 0);
  });
}

/* ---------------- Theatre (Run of Show) ---------------- */

function theatre(k: Kit, b: BlockSpec) {
  const { gx, gy, w, d, h, color } = b;
  const gold = "#d9ab4c";
  const deep = shade(color, 1.35);
  k.box("plaster", deep, [gx, gy, 0], [w, d, h], 0.03);
  trimmings(k, b, { trim: gold, sash: gold });
  const s = new Face(k, b, "s");
  const mid = w / 2;

  // Stepped crown with fins over the marquee.
  for (const [half, top] of [[1.75, h + 0.5], [1.2, h + 0.78], [0.62, h + 1.05]]) s.box("plaster", deep, [mid - half, 3.0], [half * 2, top - 3.0, 0.1 + (1.8 - half) * 0.05], 0.02);
  for (const [half, top] of [[1.75, h + 0.5], [1.2, h + 0.78], [0.62, h + 1.05]]) for (const u of [mid - half, mid + half - 0.07]) s.box("paint", gold, [u, 3.0, 0.1 + (1.8 - half) * 0.05], [0.07, top - 2.96, 0.045]);
  for (const [half, top] of [[1.75, h + 0.5], [1.2, h + 0.78], [0.62, h + 1.05]]) s.box("paint", gold, [mid - half - 0.03, top], [half * 2 + 0.06, 0.06, 0.2]);
  for (const u of [-0.3, 0, 0.3]) s.box("glow", "#ffd98a", [mid + u - 0.02, 3.2, 0.17], [0.04, 1.55 - Math.abs(u) * 0.7, 0.03], 0);
  k.halo(s.at(mid, 4.1, 0.25), 2.2, "#ffb765");

  // Marquee: a light box over the doors with bulbs under it.
  const [mw, mv, mh, out] = [3.7, 2.25, 0.74, 0.62];
  s.box("paint", "#8f1f2b", [mid - mw / 2, mv], [mw, mh, out - 0.03]);
  s.print("marquee", [mid, mv + mh / 2, out - 0.024], { surface: "lightbox" });
  for (const v of [mv - 0.03, mv + mh - 0.02]) s.box("paint", gold, [mid - mw / 2 - 0.03, v], [mw + 0.06, 0.05, out + 0.02]);
  for (let i = 0; i < 14; i++) {
    const [x, y] = s.at(mid - mw / 2 + 0.13 + (i * (mw - 0.26)) / 13, 0, out + 0.02);
    for (const v of [mv - 0.005, mv + mh + 0.005]) k.ball("glow", "#ffe7b0", [x, y, v], 0.03, 5);
  }
  for (const u of [-1.2, 0, 1.2]) {
    k.box("glow", "#ffedc4", [s.at(mid + u, 0, 0)[0] - 0.3, gy + d + 0.2, mv - 0.045], [0.6, 0.16, 0.012], 0);
    // Kept low, so the glow stays off the lettering above.
    k.halo(s.at(mid + u, mv - 0.45, 0.35), 0.95, "#ffc277");
  }
  k.pool([gx + mid, gy + d + 0.45], 2.6, "#ffc27a");

  // Blade sign on the corner, printed on both sides.
  const [bx, by] = s.at(w - 0.14, 0, 0.3);
  k.box("paint", "#5e1420", [bx - 0.05, by - 0.24, 2.15], [0.1, 0.48, 1.9]);
  sign(k, "blade", [bx + 0.056, by, 3.1], { turn: Math.PI / 2, lit: true });
  sign(k, "blade", [bx - 0.056, by, 3.1], { turn: -Math.PI / 2, lit: true });

  // Four glazed doors with brass bars, posters either side.
  const [left, dh] = [mid - 1.12, 1.55];
  for (let i = 0; i < 4; i++) {
    s.glass([left + i * 0.56, 0.1, 0.014], [0.56, dh - 0.1], true, 0);
    s.box("paint", gold, [left + i * 0.56 - 0.025, 0.08], [0.05, dh - 0.08, 0.06], 0);
    s.box("metal", gold, [left + i * 0.56 + (i % 2 ? 0.07 : 0.45), 0.45, 0.05], [0.03, 0.5, 0.03], 0);
  }
  s.box("paint", gold, [left + 4 * 0.56 - 0.025, 0.08], [0.05, dh - 0.08, 0.06], 0);
  s.box("paint", gold, [left - 0.025, dh], [2.29, 0.07, 0.07], 0);
  for (const [i, u] of [0.36, 4.22].entries()) {
    s.box("paint", gold, [u - 0.36, 0.52], [0.72, 1.0, 0.04]);
    s.print(`poster-${i}` as PrintName, [u, 1.02, 0.046], { surface: "lightbox" });
  }
  s.box("slabs", "#cfc3ae", [left - 0.2, 0], [2.64, 0.09, 0.12]);

  // Red carpet across the pavement, with brass posts and velvet rope.
  k.box("fabric", "#a3182a", [gx + mid - 0.55, gy + d + 0.1, 0.08], [1.1, 0.5, 0.012], 0);
  for (const x of [-0.72, 0.72]) {
    for (const y of [0.18, 0.52]) {
      k.cyl("metal", gold, [gx + mid + x, gy + d + y, 0.08], 0.06, 0.02, { sides: 10 });
      k.cyl("metal", gold, [gx + mid + x, gy + d + y, 0.1], 0.014, 0.4, { sides: 6 });
      k.ball("metal", gold, [gx + mid + x, gy + d + y, 0.52], 0.032, 7);
    }
    k.tube("fabric", "#a3182a", [[0.18, 0.47], [0.27, 0.39], [0.35, 0.365], [0.43, 0.39], [0.52, 0.47]].map(([y, z]): At => [gx + mid + x, gy + d + y, z]), 0.02, 5);
  }

  // East wall: two more posters, a stage door and brickless pilasters.
  const e = new Face(k, b, "e");
  for (const u of [0.08, d / 2 - 0.1, d - 0.28]) e.box("plaster", shade(color, 1.75), [u, 0.26], [0.2, h - 0.38, 0.09]);
  for (const [i, u] of [0.98, 2.42].entries()) {
    e.box("paint", gold, [u - 0.4, 1.5], [0.8, 1.12, 0.045]);
    e.print(`poster-${i + 2}` as PrintName, [u, 2.06, 0.052], { surface: "lightbox", scale: 1.12 });
  }
  e.box("paint", "#6b1a26", [2.12, 0.1], [0.6, 1.12, 0.035]);
  e.box("concrete", "#cfc3ae", [2.02, 1.22], [0.8, 0.06, 0.26]);
  const z = h + 0.035;
  waterTank(k, [gx + 0.7, gy + 0.7, z]);
  airHandler(k, [gx + 2.3, gy + 1.05, z], [1.3, 0.8, 0.5]);
  stairHead(k, [gx + 3.7, gy + 1.0, z], shade(color, 1.7));
}

/* ---------------- Giant phone (Run of Show app) ---------------- */

function phone(k: Kit, b: BlockSpec) {
  const { gx, gy, w, d, h } = b;
  const [cx, front] = [gx + w / 2, gy + d];
  const depth = 0.62;
  k.box("slabs", "#d8cdb9", [gx - 0.35, gy - 0.1, 0], [w + 0.7, d + 0.45, 0.14]);
  k.box("concrete", "#c3b7a2", [gx - 0.12, gy + 0.1, 0.14], [w + 0.24, d - 0.1, 0.14]);
  const base = 0.28;
  const tall = h - base;
  k.cutout("metal", "#3b4350", [cx, front - depth, base], rounded(w, tall, 0.34, 7), depth, { bevel: 0.05 });
  k.cutout("gloss", "#0d1016", [cx, front - 0.005, base + 0.06], rounded(w - 0.12, tall - 0.12, 0.29, 7), 0.012);
  sign(k, "app", [cx, front + 0.014, base + tall / 2], { lit: true, scale: 1.07 });
  // Speaker, side buttons and the camera on the back.
  k.box("matte", "#22262e", [cx - 0.22, front + 0.004, base + tall - 0.13], [0.44, 0.008, 0.035], 0);
  for (const [z, l] of [[3.9, 0.42], [3.3, 0.42]]) k.box("metal", "#5a6474", [gx + w - 0.01, front - 0.42, z], [0.045, 0.2, l]);
  k.box("metal", "#5a6474", [gx - 0.035, front - 0.42, 4.2], [0.045, 0.2, 0.55]);
  k.box("gloss", "#1a1e26", [cx - 0.95, front - depth - 0.05, 4.6], [0.75, 0.06, 0.9]);
  for (const [x, z] of [[-0.72, 5.25], [-0.72, 4.85]]) k.rod("gloss", "#0d1016", [cx + x, front - depth - 0.09, z], "y", 0.15, 0.05, { sides: 16 });
  k.pool([cx, front + 0.6], 2.2, "#a8f0c8");
  for (const x of [gx - 0.18, gx + w + 0.18]) {
    pot(k, [x, front + 0.12, 0.14], 0.15, "#d8d2c4");
    k.ball("matte", k.vary("#4d7f3b"), [x, front + 0.12, 0.5], [0.2, 0.2, 0.22], 8);
  }
}

/* ---------------- What each project adds ---------------- */

const features: Record<string, Feature> = {
  "hey-planner": {
    look: { trim: "#eaf4ee", sash: "#f6f3ea" },
    extra: (k, b, z) => {
      const [x, y] = [b.gx + 1.9, b.gy + 0.95];
      k.box("metal", "#39414b", [x - 1.47, y - 0.09, z + 0.32], [2.94, 0.09, 1.64]);
      sign(k, "calendar", [x, y + 0.006, z + 1.14], { lit: true });
      for (const dx of [-1.15, 0, 1.15]) {
        k.box("metal", "#59626e", [x + dx - 0.03, y - 0.15, z], [0.06, 0.06, 1.6], 0);
        k.tube("metal", "#59626e", [[x + dx, y - 0.12, z + 1.4], [x + dx, y - 0.75, z]], 0.024, 5);
      }
      waterTank(k, [b.gx + 3.65, b.gy + 0.6, z]);
      stairHead(k, [b.gx + 3.3, b.gy + 2.15, z], "#c6e0d8", [0.95, 0.85, 0.9]);
      airHandler(k, [b.gx + 1.1, b.gy + 2.2, z], [0.9, 0.65, 0.42]);
    },
  },
  "sky-electric": {
    look: { trim: "#ffffff", sash: "#0574bc" },
    extra: (k, b, z) => {
      for (const x of [1.1, 3.05]) for (const y of [0.85, 2.15]) solarPanel(k, [b.gx + x, b.gy + y, z], 1.65, 1.05);
      nameplate(k, b, "sky-electric", 4.6, 1.2);
      // Inverter and battery cabinets by the shutter.
      const e = new Face(k, b, "e");
      for (const u of [0.32, 0.62]) {
        e.box("paint", "#f1f1ee", [u, 0.55], [0.24, 0.42, 0.14]);
        e.box("glow", "#6fe0a0", [u + 0.09, 0.86, 0.14], [0.06, 0.03, 0.006], 0);
        k.tube("matte", "#3a4048", [e.at(u + 0.12, 0.97, 0.05), e.at(u + 0.12, 4.9, 0.04)], 0.012, 4);
      }
    },
  },
  gigoshift: {
    look: { trim: "#fff1cc", sash: "#2f4a6b" },
    extra: (k, b, z) => {
      nameplate(k, b, "gigoshift", 7.1);
      buildingSite(k, b, z);
    },
  },
  "hello-aya": {
    look: { trim: "#f6e2cf", sash: "#fbf1e4" },
    extra: (k, b, z) => {
      nameplate(k, b, "hello-aya", 8.56, 1.15);
      waterTank(k, [b.gx + 0.7, b.gy + 0.7, z]);
      waterTank(k, [b.gx + 1.5, b.gy + 0.7, z], "#2f62a3");
      stairHead(k, [b.gx + 3.35, b.gy + 0.8, z], "#e8c3a6");
      clothesline(k, [b.gx + 0.45, b.gy + 2.45, z], 2.3);
      dish(k, [b.gx + 3.6, b.gy + 2.5, z]);
      aerial(k, [b.gx + 2.4, b.gy + 0.6, z]);
      for (const x of [2.95, 3.2]) pot(k, [b.gx + x, b.gy + 2.85, z], 0.1);
    },
  },
  minglee: {
    look: { trim: "#fff1f5" },
    extra: (k, b, z) => {
      nameplate(k, b, "minglee", 2.42);
      new Face(k, b, "e").print("minglee", [b.d / 2, 2.42, 0.06], { surface: "lightbox" });
      waterTank(k, [b.gx + 3.6, b.gy + 0.6, z]);
      airHandler(k, [b.gx + 0.9, b.gy + 0.8, z], [0.9, 0.7, 0.42]);
      // Tables outside, under parasols, with lights strung over them.
      const y = b.gy + b.d;
      for (const [x, color] of [[0.75, "#e76f9a"], [2.15, "#2a9d8f"], [3.55, "#e9c46a"]] as const) {
        cafeTable(k, [b.gx + x, y + 1.02, 0.06], color, k.between(-0.4, 0.4));
        parasol(k, [b.gx + x, y + 1.02, 0.05], color, { r: 0.62, height: 1.25, lean: 0 });
      }
      const posts = [b.gx - 0.1, b.gx + b.w / 2, b.gx + b.w + 0.1];
      for (const x of posts) k.cyl("metal", "#59626e", [x, y + 1.38, 0.05], 0.022, 1.75, { sides: 6 });
      for (let i = 0; i < 2; i++) bulbs(k, [posts[i], y + 1.38, 1.78], [posts[i + 1], y + 1.38, 1.78], 6);
      k.pool([b.gx + b.w / 2, y + 0.95], 2.6, "#ffb873");
    },
  },
  "bandit-booking": {
    look: { trim: "#d9c8f2", sash: "#2a1645" },
    extra: (k, b, z) => {
      // A neon sign on the roof edge with a star over it.
      const [x, y] = [b.gx + b.w / 2, b.gy + b.d - 0.35];
      k.box("paint", "#24123c", [x - 1.22, y - 0.1, z + 0.5], [2.44, 0.1, 0.56]);
      sign(k, "bandit", [x, y + 0.006, z + 0.78], { lit: true });
      for (const dx of [-0.95, 0.95]) {
        k.box("metal", "#59626e", [x + dx - 0.03, y - 0.13, z], [0.06, 0.06, 1.0], 0);
        k.tube("metal", "#59626e", [[x + dx, y - 0.1, z + 0.9], [x + dx, y - 0.7, z]], 0.022, 4);
      }
      k.cutout("paint", "#5a2c86", [x, y - 0.1, z + 1.62], star(0.56), 0.1, { bevel: 0.02 });
      k.cutout("glow", "#ffd166", [x, y + 0.005, z + 1.62], star(0.42), 0.025);
      k.halo([x, y + 0.1, z + 1.62], 2.4, "#ffb13d");
      k.halo([x, y + 0.2, z + 0.78], 3.4, "#8a2c78");
      waterTank(k, [b.gx + 0.7, b.gy + 0.7, z]);
      airHandler(k, [b.gx + 2.9, b.gy + 0.95, z], [1.1, 0.8, 0.5]);
      const s = new Face(k, b, "s");
      s.print("live", [3.25, 1.75, 0.08], { surface: "lightbox" });
      s.box("paint", "#24123c", [2.76, 1.55], [0.98, 0.4, 0.075]);
      const [lx, ly] = s.at(3.25, 0, 0.2);
      k.halo([lx, ly, 1.75], 1.4, "#c81e3a");
    },
  },
  "stunt-listing": { body: hangar },
  runofshow: { body: theatre },
  "runofshow-app": { body: phone },
};

function grounds(k: Kit) {
  // Lanes between the rows of buildings.
  pad(k, "asphalt", "#64666c", [23.95, 0.4], [1.3, 13.1], 0.056);
  pad(k, "pavers", "#c99a7d", [18.6, 4.2], [5.35, 1.1], 0.057);
  pad(k, "pavers", "#c99a7d", [25.25, 4.2], [10.5, 1.1], 0.057);
  pad(k, "pavers", "#c99a7d", [18.6, 8.85], [5.35, 1.0], 0.057);
  pad(k, "pavers", "#c99a7d", [25.25, 8.95], [10.5, 0.9], 0.057);
  for (let gy = 1.2; gy < 13; gy += 1.5) pad(k, "asphalt", "#d8d3c6", [24.56, gy], [0.08, 0.7], 0.06);
  car(k, [24.6, 2.6, 0.056], -Math.PI / 2, "#e6e2d8");
  car(k, [30.35, 2.3, 0.05], Math.PI / 2, "#3d6b57");
  car(k, [30.35, 7.1, 0.05], -Math.PI / 2, "#8a8f98");
  motorbike(k, [24.55, 5.9, 0.056], -0.5);
  motorbike(k, [24.6, 6.55, 0.056], -0.35, "#23272d");

  // Greenery along the west edge, between the rows and by the phone.
  for (const [gy, d] of [[0.5, 3.4], [5.6, 3.0], [10.2, 3.1]]) {
    k.box("concrete", "#cabfad", [18.62, gy, 0], [0.62, d, 0.14]);
    pad(k, "grass", "#ffffff", [18.68, gy + 0.06], [0.5, d - 0.12], 0.145);
    hedge(k, [18.72, gy + 0.1, 0.13], [0.36, d - 0.2, 0.36]);
  }
  for (const [gx, gy, w, d] of [[30.35, 10.1, 0.95, 3.3], [34.15, 10.1, 1.55, 3.3]]) {
    k.box("concrete", "#cabfad", [gx, gy, 0], [w, d, 0.14]);
    pad(k, "grass", "#ffffff", [gx + 0.06, gy + 0.06], [w - 0.12, d - 0.12], 0.145);
  }
  tree(k, 30.85, 12.75, { scale: 0.8 });
  tree(k, 34.95, 12.2, { scale: 0.95 });
  tree(k, 34.9, 10.6, { scale: 0.7, bloom: 0.45 });
  tree(k, 35.5, 9.2, { scale: 0.7 });
  tree(k, 19.0, 9.3, { scale: 0.75 });
  tree(k, 24.6, 13.0, { scale: 0.8 });
  flowerBed(k, [30.5, 10.4, 0.13], [0.6, 1.4], ["#e63946", "#f4a261", "#e9c46a", "#e76f9a"]);
  flowerBed(k, [34.35, 12.9, 0.13], [1.1, 0.35], ["#8e6cc4", "#f5efe6", "#e76f9a"]);
  // Building materials beside the site.
  k.box("brick", "#ffffff", [35.15, 1.4, 0.05], [0.55, 0.8, 0.42], 0);
  for (let i = 0; i < 4; i++) k.box("wood", k.vary("#c0935c"), [35.1, 2.5 + i * 0.17, 0.05], [0.6, 0.14, 0.06], 0);
  crate(k, [35.4, 3.6, 0.05], [0.5, 0.42, 0.34], 0.2);
}

export function projects(k: Kit) {
  for (const [id, b] of Object.entries(projectBuildings)) {
    const { look, body, extra } = features[id] ?? {};
    if (body) body(k, b);
    else facade(k, b, look);
    extra?.(k, b, b.h + 0.035);
  }
  grounds(k);
}
