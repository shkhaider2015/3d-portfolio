import { bays, signBand, windowRows, windowsFor, type BlockSpec, type Door, type WindowSpot } from "@/lib/world";
import { shade, type At, type Kit, type Paint, type UvRect } from "../kit";
import { PANE_STYLES, paneRect } from "../panes";
import { printRect, prints, type PrintName } from "../prints";
import type { Surface } from "../specs";
import { stripedCloth } from "./props";

export type Side = "s" | "e" | "n" | "w";
type Footprint = Pick<BlockSpec, "gx" | "gy" | "w" | "d" | "h">;

const normals = { s: [0, 0, 1], e: [1, 0, 0], n: [0, 0, -1], w: [-1, 0, 0] } as const;

/**
 * One wall of a building, worked on in its own plane: `u` runs along it from the left end as
 * you look at it, `v` up from the ground, `out` away from the wall. The same detail code then
 * serves every side.
 */
export class Face {
  readonly width: number;

  constructor(
    readonly k: Kit,
    readonly b: Footprint,
    readonly side: Side,
  ) {
    this.width = side === "s" || side === "n" ? b.w : b.d;
  }

  at(u: number, v: number, out = 0): At {
    const { gx, gy, w, d } = this.b;
    if (this.side === "s") return [gx + u, gy + d + out, v];
    if (this.side === "e") return [gx + w + out, gy + d - u, v];
    if (this.side === "n") return [gx + w - u, gy - out, v];
    return [gx - out, gy + u, v];
  }

  /** A box with its lower left corner at (u, v), standing `depth` off the wall from `out`. */
  box(surface: Surface, color: Paint, [u, v, out = 0]: readonly [number, number, number?], [w, h, depth]: readonly [number, number, number], bevel?: number) {
    const [ax, ay] = this.at(u, v, out);
    const [bx, by] = this.at(u + w, v, out + depth);
    this.k.box(surface, color, [Math.min(ax, bx), Math.min(ay, by), v], [Math.abs(ax - bx), Math.abs(ay - by), h], bevel);
  }

  /** A flat panel with its lower left corner at (u, v). `lean` turns its shading slightly off the wall's. */
  panel(surface: Surface, color: Paint, [u, v, out]: readonly [number, number, number], [w, h]: readonly [number, number], uv?: UvRect, lean = 0) {
    const [nx, ny, nz] = normals[this.side];
    const [a, b] = lean ? [(this.k.random() - 0.5) * lean, (this.k.random() - 0.5) * lean] : [0, 0];
    this.k.quad(surface, color, [this.at(u, v + h, out), this.at(u + w, v + h, out), this.at(u + w, v, out), this.at(u, v, out)], uv, [nx + nz * a, ny + b, nz + nx * a]);
  }

  /** A pane of glass with a room behind it. Panes never sit quite true, so each mirrors its own bit of sky. */
  glass([u, v, out]: readonly [number, number, number], size: readonly [number, number], lit: boolean, style = Math.floor(this.k.random() * PANE_STYLES)) {
    this.panel("glass", "#ffffff", [u, v, out], size, paneRect(style, lit), 0.05);
  }

  /** A sign or poster from the print atlas, centred on (u, v). */
  print(name: PrintName, [u, v, out]: readonly [number, number, number], { surface = "print" as "print" | "lightbox", scale = 1 } = {}) {
    const [w, h] = [prints[name].w * scale, prints[name].h * scale];
    this.panel(surface, "#ffffff", [u - w / 2, v - h / 2, out], [w, h], printRect(name));
  }

  /** A round thing sticking straight out of the wall: fans, knobs, lamps. */
  stud(surface: Surface, color: Paint, [u, v, out]: readonly [number, number, number], r: number, length: number, sides = 10) {
    const far = this.side === "n" || this.side === "w" ? out + length : out;
    this.k.rod(surface, color, this.at(u, v, far), this.side === "s" || this.side === "n" ? "y" : "x", r, length, { sides });
  }
}

/* ---------------- Windows ---------------- */

export interface Look {
  /** Colour of the surrounds, sills and bands. */
  trim: string;
  /** Colour of the window frames. */
  sash: string;
  /** Concrete sunshades over the windows, as most Karachi buildings have. */
  hoods?: boolean;
  /** A thin band at every floor. */
  bands?: boolean;
  /** Wall-hung air conditioners on the east face. */
  coolers?: boolean;
}

const plain: Look = { trim: "#e9e0cf", sash: "#f1ede4", hoods: true, coolers: true };

/** A framed window: surround, sash, sill and sunshade. */
function framedWindow(f: Face, { u, v, w, h, lit }: Omit<WindowSpot, "side">, { trim, sash, hoods }: Look) {
  const t = 0.07;
  f.glass([u, v, 0.012], [w, h], lit);
  f.box("plaster", trim, [u - t, v], [t, h + t, 0.055], 0);
  f.box("plaster", trim, [u + w, v], [t, h + t, 0.055], 0);
  f.box("plaster", trim, [u, v + h], [w, t, 0.055], 0);
  for (const x of [u, u + w / 2 - 0.016, u + w - 0.032]) f.box("paint", sash, [x, v], [0.032, h, 0.032], 0);
  for (const y of [v, v + h - 0.032]) f.box("paint", sash, [u, y], [w, 0.032, 0.03], 0);
  f.box("concrete", shade(trim, 0.92), [u - 0.12, v - 0.065], [w + 0.24, 0.065, 0.13]);
  if (hoods) f.box("concrete", shade(trim, 0.96), [u - 0.13, v + h + t + 0.01], [w + 0.26, 0.05, 0.27]);
}

/** Glass from corner to corner, held by slim metal fins. */
function curtainWall(f: Face, b: BlockSpec) {
  const rows = windowRows(b).slice(1);
  const count = Math.round((f.width - 0.24) / 0.76);
  const pitch = (f.width - 0.24) / count;
  const [bottom, top] = [rows[0] - 0.32, b.sign ? signBand(b)[0] - 0.02 : b.h - 0.12];
  rows.forEach((v, row) => {
    for (let i = 0; i < count; i++) f.glass([0.12 + i * pitch, v - 0.16, 0.03], [pitch, 0.98], (i * 7 + row * 5 + (f.side === "e" ? 2 : 0)) % 4 !== 0);
    f.box("gloss", shade(b.color, 0.55), [0.12, v - 0.32], [f.width - 0.24, 0.16, 0.035], 0);
    f.box("metal", "#c4ccd4", [0.12, v - 0.18], [f.width - 0.24, 0.035, 0.07], 0);
  });
  for (let i = 0; i <= count; i++) f.box("metal", "#d3dae0", [0.12 + i * pitch - 0.02, bottom], [0.04, top - bottom, 0.12], 0);
  for (const u of [0, f.width - 0.12]) f.box("paint", shade(b.color, 1.25), [u, bottom], [0.12, top - bottom, 0.05]);
}

/** Long strips of window between concrete bands. */
function ribbonWall(f: Face, b: BlockSpec, spots: WindowSpot[]) {
  const pale = shade(b.color, 1.7);
  const edge = 0.34;
  const count = Math.round((f.width - edge * 2) / 0.47);
  const pitch = (f.width - edge * 2) / count;
  for (const [row, v] of windowRows(b).entries()) {
    // The ground row gives way to a lobby where there is one.
    if (!spots.some((s) => s.v === v)) continue;
    for (let i = 0; i < count; i++) {
      f.glass([edge + i * pitch, v, 0.012], [pitch, 0.72], (i * 5 + row * 3 + (f.side === "e" ? 1 : 0)) % 5 > 1);
      f.box("metal", "#59626e", [edge + i * pitch - 0.016, v], [0.032, 0.72, 0.05], 0);
    }
    f.box("concrete", pale, [edge - 0.06, v - 0.11], [f.width - edge * 2 + 0.12, 0.11, 0.14]);
    f.box("concrete", pale, [edge - 0.06, v + 0.72], [f.width - edge * 2 + 0.12, 0.09, 0.2]);
  }
  const top = b.sign ? signBand(b)[0] - 0.04 : b.h - 0.1;
  for (const u of [0, f.width - 0.26]) f.box("concrete", shade(b.color, 1.35), [u, 0.26], [0.26, top - 0.26, 0.12]);
}

/** Stone piers from pavement to sign, with the windows set back between them. */
function pierWall(f: Face, b: BlockSpec, spots: WindowSpot[], look: Look) {
  const { count, pitch } = bays(f.width);
  const top = b.sign ? signBand(b)[0] - 0.04 : b.h - 0.12;
  for (const s of spots) {
    framedWindow(f, s, { ...look, hoods: false });
    if (s.v > 1) f.box("plaster", shade(b.color, 0.62), [s.u - 0.07, s.v - 0.46], [s.w + 0.14, 0.3, 0.03]);
  }
  for (let i = 0; i <= count; i++) {
    const w = i === 0 || i === count ? 0.2 : 0.28;
    const u = i === 0 ? 0 : i === count ? f.width - w : i * pitch - w / 2;
    f.box("plaster", shade(b.color, 1.18), [u, 0.26], [w, top - 0.26, 0.13]);
    f.box("concrete", look.trim, [u - 0.03, top - 0.12], [w + 0.06, 0.12, 0.18]);
  }
}

/** Two flats to a floor, each with a balcony, a sliding door and somebody's washing. */
function balconyWall(f: Face, b: BlockSpec, look: Look) {
  const { k } = f;
  const cloth = ["#e8e2d4", "#c9455a", "#4f86a8", "#e3b34f", "#6d9a6c", "#d98a5a"];
  for (const [row, v] of windowRows(b).entries()) {
    const floor = v + 0.8;
    f.box("concrete", "#efdcc9", [0.12, floor], [f.width - 0.24, 0.12, 0.66]);
    if (row === 0) continue;
    const base = v - 0.38;
    for (const [flat, left] of [0.16, f.width / 2 + 0.06].entries()) {
      const w = f.width / 2 - 0.22;
      const lit = (row * 3 + flat * 2) % 5 !== 0;
      // Sliding door and side window.
      f.glass([left + 0.12, base, 0.012], [0.5, 1.02], lit);
      f.glass([left + 0.62, base, 0.012], [0.5, 1.02], lit);
      for (const u of [left + 0.09, left + 0.6, left + 1.1]) f.box("paint", look.sash, [u, base], [0.04, 1.04, 0.05], 0);
      f.box("paint", look.sash, [left + 0.09, base + 1.02], [1.05, 0.05, 0.05], 0);
      framedWindow(f, { u: left + 1.32, v: v + 0.02, w: 0.36, h: 0.56, lit: !lit }, { ...look, hoods: false });
      // Railing.
      const rail = ["#3a4048", "#f1ede4", "#2f6f73"][(row + flat) % 3];
      const y = floor - 1.3 + 0.12;
      for (let u = left; u <= left + w + 0.001; u += w / 9) f.box("paint", rail, [u - 0.011, y, 0.6], [0.022, 0.4, 0.022], 0);
      f.box("paint", rail, [left - 0.02, y + 0.4, 0.585], [w + 0.04, 0.035, 0.05]);
      for (const u of [left - 0.011, left + w - 0.011]) f.box("paint", rail, [u, y + 0.4], [0.022, 0.03, 0.6], 0);
      // Washing, or plants.
      if ((row + flat) % 2) {
        for (let i = 0; i < 4; i++) {
          const [u, cw, drop] = [left + 0.12 + i * 0.42, k.between(0.22, 0.32), k.between(0.26, 0.42)];
          f.box("fabric", k.vary(cloth[Math.floor(k.random() * cloth.length)]), [u, y + 0.41 - drop, 0.64], [cw, drop, 0.018], 0);
        }
      } else {
        for (const u of [left + 0.2, left + w - 0.25]) {
          const [gx, gy] = f.at(u, 0, 0.48);
          k.cyl("matte", "#b4603c", [gx, gy, y], 0.07, 0.13, { top: 0.09, sides: 8 });
          k.ball("matte", k.vary("#4d7f3b"), [gx, gy, y + 0.24], [0.13, 0.13, 0.15], 7);
        }
      }
    }
  }
  // Party wall between the two flats.
  const rows = windowRows(b);
  f.box("plaster", shade(b.color, 1.12), [f.width / 2 - 0.05, rows[0] + 0.92], [0.1, (rows.length - 1) * 1.3 - 0.12, 0.6]);
}

/** A split air conditioner on brackets, with its pipe run to the window. */
function cooler(f: Face, u: number, v: number) {
  const { k } = f;
  const body = k.vary("#e6e3da", 0.06);
  for (const x of [u - 0.15, u + 0.13]) f.box("metal", "#6d7278", [x, v - 0.05], [0.025, 0.05, 0.3], 0);
  f.box("paint", body, [u - 0.23, v, 0.07], [0.46, 0.31, 0.2]);
  f.stud("matte", "#23272d", [u - 0.05, v + 0.155, 0.262], 0.125, 0.012, 14);
  f.stud("paint", body, [u - 0.05, v + 0.155, 0.27], 0.035, 0.012, 8);
  for (const a of [0, Math.PI / 3, (Math.PI * 2) / 3]) {
    const [cu, cv] = [Math.cos(a) * 0.122, Math.sin(a) * 0.122];
    k.tube("paint", body, [f.at(u - 0.05 - cu, v + 0.155 - cv, 0.28), f.at(u - 0.05 + cu, v + 0.155 + cv, 0.28)], 0.006, 3);
  }
  k.tube("matte", "#d8d2c2", [f.at(u + 0.2, v + 0.08, 0.1), f.at(u + 0.27, v + 0.1, 0.04), f.at(u + 0.27, v - 0.42, 0.03)], 0.016, 5);
}

/* ---------------- Doors ---------------- */

const lamplight = "#ffc27a";

/** A flat canopy on two hangers, with light under it. */
function canopy(f: Face, at: number, w: number, v: number, depth: number, color: string) {
  f.box("concrete", color, [at - w / 2, v], [w, 0.08, depth]);
  f.box("glow", "#ffe7b8", [at - w / 2 + 0.12, v - 0.012, depth * 0.45], [w - 0.24, 0.012, 0.05], 0);
  for (const u of [at - w / 2 + 0.16, at + w / 2 - 0.16]) f.k.tube("metal", "#9aa2aa", [f.at(u, v + 0.08, depth - 0.08), f.at(u, v + 0.42, 0.01)], 0.012, 4);
}

function lobby(f: Face, { at, w, h }: Door, trim: string) {
  const [left, bottom] = [at - w / 2, 0.08];
  const count = Math.max(2, Math.round(w / 0.55));
  const pitch = w / count;
  for (let i = 0; i < count; i++) {
    f.glass([left + i * pitch, bottom, 0.012], [pitch, h - bottom], true, 4);
    f.box("metal", "#aab2ba", [left + i * pitch - 0.018, bottom], [0.036, h - bottom, 0.06], 0);
  }
  f.box("metal", "#aab2ba", [left + w - 0.018, bottom], [0.036, h - bottom, 0.06], 0);
  f.box("metal", "#aab2ba", [left, h * 0.74], [w, 0.035, 0.055], 0);
  // Handles on the middle pair.
  const middle = left + Math.round(count / 2) * pitch;
  for (const u of [middle - 0.075, middle + 0.05]) f.box("metal", "#e8ecef", [u, 0.42, 0.07], [0.025, 0.34, 0.025], 0);
  for (const u of [left - 0.12, left + w]) f.box("concrete", trim, [u, 0], [0.12, h + 0.1, 0.12]);
  f.box("concrete", trim, [left - 0.12, h], [w + 0.24, 0.12, 0.14]);
  canopy(f, at, w * 0.8, h + 0.16, 0.6, shade(trim, 0.95));
  f.box("slabs", "#d9d0bf", [left - 0.05, 0], [w + 0.1, 0.07, 0.42]);
  const [gx, gy] = f.at(at, 0, 0.7);
  f.k.pool([gx, gy], 1.9, lamplight);
}

/** A cloth awning in stripes, sagging a little, with a scalloped edge. */
export function awning(f: Face, at: number, w: number, v: number, depth: number, color: string, stripe = "#f8f0de") {
  const { k } = f;
  const drop = depth * 0.55;
  const edge = (u: number, t: number) => f.at(at - w / 2 + u * w, v - drop * t - Math.sin(t * Math.PI) * 0.02, depth * t);
  stripedCloth(k, edge, w, color, stripe);
  for (const u of [0, 1]) k.tube("metal", "#8a9098", [edge(u, 1), f.at(at - w / 2 + u * w, v - drop, 0)], 0.012, 4);
  k.tube("metal", "#8a9098", [edge(0, 1), edge(1, 1)], 0.014, 4);
}

function shop(f: Face, { at, w, h, color = "#b32734" }: Door, trim: string) {
  const left = at - w / 2;
  const doorWidth = Math.min(0.62, w * 0.34);
  const count = Math.max(1, Math.round((w - doorWidth) / 0.7));
  const pitch = (w - doorWidth) / count;
  f.box("plaster", shade(trim, 0.7), [left, 0], [w - doorWidth, 0.24, 0.06]);
  for (let i = 0; i < count; i++) {
    f.glass([left + i * pitch, 0.24, 0.012], [pitch, h - 0.24], true, i % 2 ? 6 : 0);
    f.box("paint", "#2b2f36", [left + i * pitch - 0.02, 0.24], [0.04, h - 0.24, 0.06], 0);
  }
  f.glass([left + w - doorWidth, 0.05, 0.012], [doorWidth, h - 0.05], true, 2);
  for (const u of [left + w - doorWidth - 0.02, left + w - 0.02]) f.box("paint", "#2b2f36", [u, 0], [0.045, h, 0.07], 0);
  f.box("paint", "#2b2f36", [left, h - 0.02], [w, 0.05, 0.07], 0);
  f.box("metal", "#d9dde0", [left + w - doorWidth + 0.07, 0.5, 0.05], [0.025, 0.26, 0.025], 0);
  awning(f, at, w + 0.2, h + 0.3, 0.62, color);
  f.box("slabs", "#cfc6b4", [left, 0], [w, 0.05, 0.3]);
  const [gx, gy] = f.at(at, 0, 0.6);
  f.k.pool([gx, gy], 1.8, lamplight);
}

function panelledDoor(f: Face, { at, w, h, color = "#5a3a26" }: Door, trim: string) {
  const left = at - w / 2;
  const light = h * 0.2; // fanlight over the leaves
  const leaf = w / 2;
  f.box("wood", color, [left, 0.08], [w, h - light - 0.08, 0.03], 0);
  for (const u of [left, left + leaf]) {
    for (const [v, ph] of [[0.16, 0.36], [0.6, h - light - 0.7]] as const) f.box("wood", shade(color, 1.3), [u + 0.06, v, 0.03], [leaf - 0.12, ph, 0.022]);
  }
  f.box("wood", shade(color, 0.6), [at - 0.012, 0.08, 0.03], [0.024, h - light - 0.08, 0.02], 0);
  for (const u of [at - 0.07, at + 0.07]) f.stud("metal", "#d8b45a", [u, h * 0.42, 0.03], 0.024, 0.05, 8);
  f.glass([left, h - light, 0.012], [w, light], true, 2);
  f.box("wood", shade(color, 0.8), [left, h - light - 0.02], [w, 0.04, 0.05], 0);
  for (const u of [left - 0.13, left + w]) f.box("concrete", trim, [u, 0], [0.13, h, 0.12]);
  f.box("concrete", trim, [left - 0.2, h], [w + 0.4, 0.13, 0.22]);
  f.box("concrete", "#c9beaa", [left - 0.18, 0], [w + 0.36, 0.08, 0.4]);
  // A lamp on either side.
  for (const u of [left - 0.24, left + w + 0.24]) {
    f.stud("paint", "#2b2f36", [u, h * 0.74, 0], 0.03, 0.08, 6);
    const [gx, gy] = f.at(u, 0, 0.11);
    f.k.ball("glow", "#ffe2a8", [gx, gy, h * 0.74 + 0.05], 0.05, 8);
    f.k.halo([gx, gy, h * 0.74 + 0.05], 0.75, lamplight);
  }
  const [gx, gy] = f.at(at, 0, 0.5);
  f.k.pool([gx, gy], 1.6, lamplight);
}

/** A steel roller shutter, pulled down. */
export function shutter(f: Face, { at, w, h, color = "#8a949c" }: Pick<Door, "at" | "w" | "h" | "color">) {
  const left = at - w / 2;
  const slats = Math.round(h / 0.1);
  for (let i = 0; i < slats; i++) f.box("paint", f.k.vary(color, 0.05), [left, (i * h) / slats], [w, h / slats, 0.045], 0.018);
  for (const u of [left - 0.05, left + w]) f.box("metal", "#7b8288", [u, 0], [0.05, h, 0.07], 0);
  f.box("paint", shade(color, 0.8), [left - 0.07, h], [w + 0.14, 0.2, 0.2]);
  f.box("metal", "#d0d4d8", [at - 0.09, 0.09, 0.045], [0.18, 0.03, 0.03], 0);
}

const doorKinds = { lobby, shop, door: panelledDoor, shutter };

/* ---------------- Whole buildings ---------------- */

/**
 * A hipped roof of clay tiles over a rectangle, with ridge tiles, fascia and gutter. `z` is the
 * height of the eaves, `rise` how far the ridge stands above them.
 */
export function hipRoof(k: Kit, { gx, gy, w, d }: Pick<Footprint, "gx" | "gy" | "w" | "d">, z: number, rise: number, overhang = 0.32, tiles = "#ffffff") {
  const [x0, x1, y0, y1] = [gx - overhang, gx + w + overhang, gy - overhang, gy + d + overhang];
  const [cx, cy, top] = [(x0 + x1) / 2, (y0 + y1) / 2, z + rise];
  const inset = Math.min(x1 - x0, y1 - y0) / 2;
  const wide = x1 - x0 > y1 - y0;
  // The ends of the ridge: west and east, or north and south when the roof is deeper than wide.
  const [a, b]: [At, At] = wide ? [[x0 + inset, cy, top], [x1 - inset, cy, top]] : [[cx, y0 + inset, top], [cx, y1 - inset, top]];
  // Each slope, seen from outside: left and right end of its eave, then of the ridge above it.
  const slopes: [At, At, At, At][] = [
    [[x0, y1, z], [x1, y1, z], wide ? a : b, b],
    [[x1, y1, z], [x1, y0, z], b, wide ? b : a],
    [[x1, y0, z], [x0, y0, z], wide ? b : a, a],
    [[x0, y0, z], [x0, y1, z], a, wide ? a : b],
  ];
  for (const [left, right, topLeft, topRight] of slopes) {
    const length = Math.hypot(right[0] - left[0], right[1] - left[1]);
    const way = [(right[0] - left[0]) / length, (right[1] - left[1]) / length];
    const point = (u: number, v: number): At =>
      [0, 1, 2].map((i) => (topLeft[i] + (topRight[i] - topLeft[i]) * u) * (1 - v) + (left[i] + (right[i] - left[i]) * u) * v) as unknown as At;
    const slant = Math.hypot(rise, inset);
    k.sheet("clay", tiles, point, 6, 4, {
      uv: (u, v) => {
        const p = point(u, v);
        return [(p[0] - left[0]) * way[0] + (p[1] - left[1]) * way[1], v * slant];
      },
    });
  }
  // Ridge and hip tiles
  const cap = "#b5563a";
  for (const [corner, end] of [[[x0, y0, z], a], [[x1, y1, z], b], [[x1, y0, z], wide ? b : a], [[x0, y1, z], wide ? a : b]] as [At, At][]) k.tube("matte", cap, [corner, end], 0.055, 6);
  if (inset * 2 < Math.max(x1 - x0, y1 - y0) - 0.01) k.tube("matte", cap, [a, b], 0.065, 6);
  // Boarded eaves and a gutter all round
  k.box("wood", "#d9c7a4", [x0 + 0.02, y0 + 0.02, z - 0.07], [x1 - x0 - 0.04, y1 - y0 - 0.04, 0.05], 0);
  const t = 0.055;
  for (const [x, y, gw, gd] of [[x0 - t, y0 - t, x1 - x0 + 2 * t, t], [x0 - t, y1, x1 - x0 + 2 * t, t], [x0 - t, y0, t, y1 - y0], [x1, y0, t, y1 - y0]]) k.box("paint", "#e9e4d8", [x, y, z - 0.08], [gw, gd, 0.09]);
}

/** Everything around the walls: base course and cornice, and unless `parapet` is 0 the parapet and roof deck. */
export function trimmings(k: Kit, b: Footprint & { color: string }, { trim }: Look, parapet = 0.32) {
  const { gx, gy, w, d, h } = b;
  k.box("concrete", shade(b.color, 0.5), [gx - 0.06, gy - 0.06, 0], [w + 0.12, d + 0.12, 0.26]);
  k.box("concrete", trim, [gx - 0.08, gy - 0.08, h - 0.1], [w + 0.16, d + 0.16, 0.12]);
  if (!parapet) return;
  const t = 0.13;
  const wall = shade(b.color, 0.94);
  for (const [x, y, pw, pd] of [[gx, gy, w, t], [gx, gy + d - t, w, t], [gx, gy + t, t, d - 2 * t], [gx + w - t, gy + t, t, d - 2 * t]]) {
    k.box("plaster", wall, [x, y, h + 0.02], [pw, pd, parapet], 0);
  }
  const lip = 0.03;
  for (const [x, y, pw, pd] of [[gx, gy, w, t], [gx, gy + d - t, w, t], [gx, gy, t, d], [gx + w - t, gy, t, d]]) {
    k.box("concrete", trim, [x - lip, y - lip, h + 0.02 + parapet], [pw + lip * 2, pd + lip * 2, 0.05]);
  }
  k.box("concrete", "#b9ad9c", [gx + t, gy + t, h], [w - 2 * t, d - 2 * t, 0.035], 0);
}

/** The plain north and west walls: drainpipes and a few small bathroom windows. */
function backs(k: Kit, b: BlockSpec) {
  for (const side of ["n", "w"] as const) {
    const f = new Face(k, b, side);
    for (const v of windowRows(b)) {
      for (const u of [f.width * 0.3, f.width * 0.68]) {
        f.glass([u - 0.16, v + 0.12, 0.012], [0.32, 0.42], k.random() > 0.6, 2);
        f.box("concrete", "#cfc5b4", [u - 0.21, v + 0.06], [0.42, 0.06, 0.08], 0);
        f.box("paint", "#e8e4da", [u - 0.19, v + 0.54], [0.38, 0.04, 0.05], 0);
      }
    }
    for (const u of [0.3, f.width - 0.35]) {
      k.tube("matte", "#8d9298", [f.at(u, 0.1, 0.07), f.at(u, b.h - 0.12, 0.07)], 0.035, 6);
      for (let v = 0.8; v < b.h - 0.4; v += 1.3) f.box("metal", "#6d7278", [u - 0.05, v], [0.1, 0.03, 0.11], 0);
    }
  }
}

export interface Dress extends Partial<Look> {
  /** What the walls are made of, and their colour if it isn't the building's own. */
  walls?: Surface;
  paint?: string;
  /** Height of the wall around the roof; 0 leaves the top open for a pitched roof. */
  parapet?: number;
}

/** A whole building from its spec: walls, windows, doors, coolers, roof edge and plain backs. */
export function facade(k: Kit, b: BlockSpec, { walls = "plaster", paint = b.color, parapet, ...options }: Dress = {}) {
  const look = { ...plain, ...options };
  k.box(walls, paint, [b.gx, b.gy, 0], [b.w, b.d, b.h], 0.03);
  trimmings(k, b, look, parapet);
  backs(k, b);
  const spots = windowsFor(b);
  for (const side of ["s", "e"] as const) {
    const f = new Face(k, b, side);
    const mine = spots.filter((s) => s.side === side);
    if (b.windows) {
      if (b.facade === "curtain") curtainWall(f, b);
      else if (b.facade === "ribbon") ribbonWall(f, b, mine);
      else if (b.facade === "piers") pierWall(f, b, mine, look);
      else if (b.facade === "balconies" && side === "s") balconyWall(f, b, look);
      else for (const s of mine) framedWindow(f, s, look);
    }
    if (look.bands) for (const v of windowRows(b).slice(1)) f.box("plaster", look.trim, [0, v - 0.32], [f.width, 0.07, 0.045]);
    for (const door of b.doors ?? []) if (door.side === side) doorKinds[door.kind](f, door, look.trim);
  }
  if (look.coolers && b.windows) {
    const f = new Face(k, b, "e");
    const { count, pitch } = bays(f.width);
    windowRows(b).forEach((v, row) => {
      for (let i = 1; i < count; i++) {
        const blocked = (b.doors ?? []).some((d) => d.side === "e" && v < d.h + 0.3 && Math.abs(d.at - i * pitch) < d.w / 2 + 0.3);
        if ((i * 3 + row * 2 + Math.round(b.gx)) % 4 === 0 && !blocked) cooler(f, i * pitch, v + 0.02);
      }
    });
  }
}
