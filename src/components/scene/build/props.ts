import type { Vec2 } from "@/lib/world";
import { arc, shade, type At, type Kit, type Paint } from "../kit";
import { printRect, prints, type PrintName } from "../prints";

/* Small things used in several places. Each stands on `at`, the centre of its base. */

/** A free-standing print facing `turn` (0 = south), centred on `at`. `back` tilts its top away. */
export function sign(k: Kit, name: PrintName, at: At, { turn = 0, back = 0, lit = false, scale = 1 }: { turn?: number; back?: number; lit?: boolean; scale?: number } = {}) {
  const [w, h] = [(prints[name].w * scale) / 2, (prints[name].h * scale) / 2];
  k.place(at, [-back, turn, 0], () => k.quad(lit ? "lightbox" : "print", "#ffffff", [[-w, 0, h], [w, 0, h], [w, 0, -h], [-w, 0, -h]], printRect(name)));
}

/* ---------------- Rooftops ---------------- */

/** The ribbed plastic water tank found on every Karachi roof. */
export function waterTank(k: Kit, [gx, gy, z]: At, color = "#2f3a4a", size = 1) {
  const r = 0.3 * size;
  const h = 0.62 * size;
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box("brick", "#ffffff", [gx + dx * r * 0.72 - 0.06, gy + dy * r * 0.72 - 0.06, z], [0.12, 0.12, 0.14], 0);
  k.box("concrete", "#a9a094", [gx - r - 0.05, gy - r - 0.05, z + 0.14], [r * 2 + 0.1, r * 2 + 0.1, 0.06]);
  const base = z + 0.2;
  const ribs: Vec2[] = [[0, 0], [r * 0.94, 0]];
  for (let i = 0; i < 4; i++) {
    const v = (h * (i + 0.5)) / 4;
    ribs.push([r * 0.96, v - h * 0.07], [r * 1.03, v - h * 0.03], [r * 1.03, v + h * 0.03], [r * 0.96, v + h * 0.07]);
  }
  ribs.push([r * 0.94, h], [r * 0.45, h * 1.16], [r * 0.42, h * 1.16], [r * 0.42, h * 1.24], [0, h * 1.25]);
  k.lathe("paint", color, [gx, gy, base], ribs, 18);
  k.tube("matte", "#c9c4b8", [[gx + r, gy + 0.04, base + 0.08], [gx + r + 0.12, gy + 0.04, base + 0.08], [gx + r + 0.12, gy + 0.04, z + 0.03], [gx + r + 0.5, gy + 0.04, z + 0.03]], 0.022, 5);
}

/** A satellite dish looking south-west, up at the sky. */
export function dish(k: Kit, [gx, gy, z]: At, size = 0.3, turn = -0.7) {
  k.tube("metal", "#8b9299", [[gx, gy, z], [gx, gy, z + size * 1.3]], 0.022, 6);
  k.place([gx, gy, z + size * 1.35], [0.95, turn, 0], () => {
    const bowl: Vec2[] = Array.from({ length: 6 }, (_, i) => [(size * i) / 5, size * 0.32 * (i / 5) ** 2]);
    k.lathe("paint", "#d9dadb", [0, 0, 0], bowl.slice().reverse().map(([r, v]): Vec2 => [r, v]), 18);
    k.lathe("paint", "#b4b8bb", [0, 0, -0.008], bowl, 18);
    k.tube("metal", "#8b9299", [[0, size * 0.9, size * 0.3], [0, 0, size * 0.85]], 0.01, 4);
    k.ball("paint", "#4b5158", [0, 0, size * 0.86], 0.035, 6);
  });
}

/** A big rooftop air handler with a fan on top. */
export function airHandler(k: Kit, [gx, gy, z]: At, [w, d, h]: At = [1, 0.8, 0.55]) {
  k.box("paint", "#c4c9cc", [gx - w / 2, gy - d / 2, z + 0.08], [w, d, h]);
  for (const x of [-w / 2 + 0.06, w / 2 - 0.12]) k.box("metal", "#666d74", [gx + x, gy - d / 2, z], [0.06, d, 0.08], 0);
  for (let i = 0; i < 6; i++) k.box("paint", "#8d949a", [gx - w / 2 + 0.08, gy + d / 2, z + 0.17 + (i * (h - 0.2)) / 6], [w - 0.16, 0.012, 0.03], 0);
  const r = Math.min(w, d) * 0.34;
  k.cyl("paint", "#9ba2a8", [gx, gy, z + h + 0.08], r, 0.07, { sides: 18 });
  k.cyl("matte", "#262a30", [gx, gy, z + h + 0.151], r * 0.88, 0.004, { sides: 18 });
  for (const a of [0.2, 0.2 + Math.PI / 2]) k.place([gx, gy, z + h + 0.16], a, () => k.box("metal", "#8d949a", [-r * 0.88, -0.025, 0], [r * 1.76, 0.05, 0.012], 0));
}

/** The little room where the stairs come out on the roof. */
export function stairHead(k: Kit, [gx, gy, z]: At, color: string, [w, d, h]: At = [1.1, 0.9, 0.95]) {
  k.box("plaster", color, [gx - w / 2, gy - d / 2, z], [w, d, h]);
  k.box("concrete", "#cbbfae", [gx - w / 2 - 0.08, gy - d / 2 - 0.08, z + h], [w + 0.16, d + 0.16, 0.08]);
  k.box("paint", "#5d6b74", [gx - 0.21, gy + d / 2, z + 0.03], [0.42, 0.03, 0.74]);
  k.box("metal", "#cfd4d8", [gx + 0.12, gy + d / 2 + 0.03, z + 0.38], [0.03, 0.02, 0.08], 0);
}

/** A television aerial on a pole. */
export function aerial(k: Kit, [gx, gy, z]: At, height = 1.3, turn = 0.5) {
  k.tube("metal", "#8b9299", [[gx, gy, z], [gx, gy, z + height]], 0.016, 5);
  k.place([gx, gy, z + height * 0.94], turn, () => {
    k.tube("metal", "#aab1b7", [[-0.34, 0, 0], [0.34, 0, 0]], 0.009, 4);
    for (let i = 0; i < 6; i++) k.tube("metal", "#aab1b7", [[-0.3 + i * 0.12, -0.2 + i * 0.022, 0], [-0.3 + i * 0.12, 0.2 - i * 0.022, 0]], 0.006, 3);
  });
}

/** Column ends with bare steel, waiting for the next floor. */
export function rebar(k: Kit, [gx, gy, z]: At, height = 0.35) {
  k.box("concrete", "#a59c90", [gx - 0.12, gy - 0.12, z], [0.24, 0.24, height]);
  for (const [dx, dy] of [[-0.07, -0.07], [0.07, -0.07], [-0.07, 0.07], [0.07, 0.07]]) {
    k.tube("metal", "#8a5a3c", [[gx + dx, gy + dy, z + height], [gx + dx * 1.2, gy + dy * 1.3, z + height + k.between(0.3, 0.5)]], 0.011, 4);
  }
}

/** Washing on a line between two posts, running east. */
export function clothesline(k: Kit, [gx, gy, z]: At, length: number) {
  for (const x of [0, length]) k.tube("wood", "#7a5a3c", [[gx + x, gy, z], [gx + x, gy, z + 0.85]], 0.022, 5);
  k.tube("matte", "#d8d2c2", Array.from({ length: 7 }, (_, i): At => [gx + (length * i) / 6, gy, z + 0.82 - Math.sin((i / 6) * Math.PI) * 0.06]), 0.006, 3);
  const cloth = ["#f1ece0", "#c9455a", "#4f86a8", "#e3b34f", "#7aa37a", "#8e6cc4"];
  for (let x = 0.16; x < length - 0.3; ) {
    const [w, h] = [k.between(0.2, 0.36), k.between(0.28, 0.48)];
    const top = z + 0.8 - Math.sin((x / length) * Math.PI) * 0.06;
    const lean = k.between(-0.05, 0.09);
    k.sheet("fabric", k.vary(cloth[Math.floor(k.random() * cloth.length)]), (u, v) => [gx + x + u * w, gy + v * v * lean, top - v * h], 1, 3);
    x += w + 0.07;
  }
}

/** A framed solar module on a tilted rack, facing south. */
export function solarPanel(k: Kit, [gx, gy, z]: At, w = 1.6, d = 1) {
  const tilt = 0.42;
  const rise = Math.sin(tilt) * d;
  const run = Math.cos(tilt) * d;
  const front = z + 0.16;
  for (const x of [-w * 0.36, w * 0.36]) {
    k.tube("metal", "#a4abb1", [[gx + x, gy + run / 2 - 0.06, z], [gx + x, gy + run / 2 - 0.06, front + 0.02]], 0.02, 5);
    k.tube("metal", "#a4abb1", [[gx + x, gy - run / 2 + 0.06, z], [gx + x, gy - run / 2 + 0.06, front + rise - 0.03]], 0.02, 5);
    k.tube("metal", "#a4abb1", [[gx + x, gy + run / 2, z + 0.01], [gx + x, gy - run / 2, z + 0.01]], 0.018, 4);
  }
  k.place([gx, gy, front + rise / 2], [tilt, 0, 0], () => {
    k.box("metal", "#c9d0d6", [-w / 2, -d / 2, -0.02], [w, d, 0.045]);
    const [u, v] = [w / 2 - 0.03, d / 2 - 0.03];
    k.quad("print", "#ffffff", [[-u, -v, 0.027], [u, -v, 0.027], [u, v, 0.027], [-u, v, 0.027]], printRect("solar"));
  });
}

/* ---------------- Street ---------------- */

/** A slatted wooden crate, open at the top. */
export function crate(k: Kit, [gx, gy, z]: At, [w, d, h]: At = [0.56, 0.46, 0.3], turn = 0) {
  k.place([gx, gy, z], turn, () => {
    const wood = "#b98a56";
    for (let i = 0; i < 3; i++) {
      const v = (h * (i + 0.12)) / 3;
      for (const y of [-d / 2, d / 2 - 0.02]) k.box("wood", k.vary(wood), [-w / 2, y, v], [w, 0.02, h * 0.26], 0);
      for (const x of [-w / 2, w / 2 - 0.02]) k.box("wood", k.vary(wood), [x, -d / 2 + 0.02, v], [0.02, d - 0.04, h * 0.26], 0);
    }
    for (const x of [-w / 2 + 0.02, w / 2 - 0.06]) for (const y of [-d / 2 + 0.02, d / 2 - 0.06]) k.box("wood", shade(wood, 0.75), [x, y, 0], [0.04, 0.04, h], 0);
    k.box("wood", shade(wood, 0.6), [-w / 2 + 0.02, -d / 2 + 0.02, 0.02], [w - 0.04, d - 0.04, h * 0.45], 0);
  });
}

/** A crate heaped with fruit or vegetables. */
export function produce(k: Kit, at: At, color: string, { size = [0.56, 0.46, 0.3], r = 0.062, turn = 0 }: { size?: At; r?: number; turn?: number } = {}) {
  crate(k, at, size, turn);
  const [w, d, h] = size;
  k.place(at, turn, () => {
    const [nx, ny] = [Math.floor((w - 0.08) / (r * 1.75)), Math.floor((d - 0.08) / (r * 1.75))];
    for (let layer = 0; layer < 2; layer++) {
      for (let i = layer; i < nx - layer; i++) {
        for (let j = layer; j < ny - layer; j++) {
          const spot: At = [(i - (nx - 1) / 2) * r * 1.78 + k.between(-0.01, 0.01), (j - (ny - 1) / 2) * r * 1.78 + k.between(-0.01, 0.01), h * 0.86 + layer * r * 1.25];
          k.ball("matte", k.vary(color, 0.2), spot, r * k.between(0.88, 1.06), 6);
        }
      }
    }
  });
}

/** An open sack with its rim rolled down, full of spice or grain. */
export function sack(k: Kit, [gx, gy, z]: At, filling: string, size = 1) {
  const s = size;
  k.lathe("fabric", k.vary("#c9ae7c", 0.1), [gx, gy, z], [[0, 0], [0.17 * s, 0], [0.215 * s, 0.1 * s], [0.205 * s, 0.26 * s], [0.225 * s, 0.31 * s], [0.215 * s, 0.35 * s], [0.18 * s, 0.33 * s]], 11);
  k.lathe("matte", filling, [gx, gy, z + 0.31 * s], [[0.185 * s, 0], [0.11 * s, 0.085 * s], [0, 0.14 * s]], 11);
}

/** A round clay pot with a rim. */
export function pot(k: Kit, at: At, r = 0.14, color = "#b4603c") {
  k.lathe("matte", k.vary(color, 0.1), at, [[0, 0], [r * 0.62, 0], [r * 0.95, r * 1.35], [r * 1.12, r * 1.4], [r * 1.12, r * 1.65], [r * 0.95, r * 1.65], [r * 0.9, r * 1.45], [0, r * 1.45]], 12);
}

export function bench(k: Kit, [gx, gy, z]: At, turn = 0, w = 1.35) {
  k.place([gx, gy, z], turn, () => {
    for (const x of [-w / 2 + 0.12, w / 2 - 0.18]) {
      k.box("metal", "#3b4148", [x, -0.18, 0], [0.06, 0.05, 0.74]);
      k.box("metal", "#3b4148", [x, 0.14, 0], [0.06, 0.05, 0.34]);
      k.box("metal", "#3b4148", [x, -0.18, 0.31], [0.06, 0.37, 0.04]);
    }
    for (let i = 0; i < 4; i++) k.box("wood", k.vary("#a5713f"), [-w / 2, -0.15 + i * 0.09, 0.35], [w, 0.075, 0.035]);
    for (let i = 0; i < 3; i++) k.box("wood", k.vary("#a5713f"), [-w / 2, -0.13, 0.45 + i * 0.1], [w, 0.03, 0.08]);
  });
}

export function tyre(k: Kit, at: At, turn: number | [number, number, number] = 0, r = 0.27) {
  k.place(at, turn, () => {
    const w = 0.15;
    k.lathe("matte", "#22252b", [0, 0, 0], [[r * 0.58, 0.02], [r * 0.92, 0], [r, w * 0.25], [r, w * 0.75], [r * 0.92, w], [r * 0.58, w - 0.02], [r * 0.58, 0.02]], 18);
  });
}

/** A taped cardboard parcel with an address label. */
export function parcel(k: Kit, [gx, gy, z]: At, [w, d, h]: At, turn = 0) {
  k.place([gx, gy, z], turn, () => {
    k.box("matte", k.vary("#c39a63", 0.08), [-w / 2, -d / 2, 0], [w, d, h]);
    k.box("paint", "#dcc08d", [-0.035, -d / 2 - 0.003, 0], [0.07, d + 0.006, h + 0.003], 0);
    const [lw, lh] = [Math.min(0.3, w * 0.6) / 2, Math.min(0.2, h * 0.6) / 2];
    k.quad("print", "#ffffff", [[w * 0.2 - lw, d / 2 + 0.006, h * 0.5 + lh], [w * 0.2 + lw, d / 2 + 0.006, h * 0.5 + lh], [w * 0.2 + lw, d / 2 + 0.006, h * 0.5 - lh], [w * 0.2 - lw, d / 2 + 0.006, h * 0.5 - lh]], printRect("parcel"));
  });
}

/** A café table with two chairs. */
export function cafeTable(k: Kit, [gx, gy, z]: At, color: string, turn = 0) {
  k.place([gx, gy, z], turn, () => {
    k.cyl("metal", "#4a5057", [0, 0, 0], 0.14, 0.02, { sides: 12 });
    k.cyl("metal", "#4a5057", [0, 0, 0.02], 0.02, 0.4, { sides: 6 });
    k.cyl("paint", "#f2ede2", [0, 0, 0.42], 0.23, 0.025, { sides: 16 });
    for (const side of [-1, 1]) {
      k.place([side * 0.36, 0, 0], side * 0.25, () => {
        for (const [x, y] of [[-0.09, -0.09], [0.09, -0.09], [-0.09, 0.09], [0.09, 0.09]]) k.cyl("metal", "#4a5057", [x, y, 0], 0.011, 0.26, { sides: 4 });
        k.box("paint", color, [-0.11, -0.11, 0.26], [0.22, 0.22, 0.025]);
        k.box("paint", color, [side * 0.1 - 0.012, -0.11, 0.36], [0.024, 0.22, 0.17]);
      });
    }
  });
}

/** A string of warm bulbs hung between posts or walls. */
export function bulbs(k: Kit, from: At, to: At, count: number, sag = 0.18) {
  const point = (t: number): At => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t - Math.sin(t * Math.PI) * sag];
  k.tube("matte", "#22252b", Array.from({ length: 11 }, (_, i) => point(i / 10)), 0.009, 3);
  for (let i = 0; i < count; i++) {
    const [x, y, z] = point((i + 0.5) / count);
    k.ball("glow", "#ffe0a0", [x, y, z - 0.05], 0.034, 6);
    k.halo([x, y, z - 0.05], 0.42, "#ffb765");
  }
}

/**
 * Striped cloth with a scalloped edge hanging off its front, for awnings and market stalls.
 * `point` gives the cloth: u from left to right, t from back to front. It is about `width` wide.
 */
export function stripedCloth(k: Kit, point: (u: number, t: number) => At, width: number, color: string, other = "#f8f0de", hem = 0.07) {
  const stripes = Math.max(3, Math.round(width / 0.2)) | 1;
  // Each stripe is its own strip, so the colours change sharply.
  for (let i = 0; i < stripes; i++) {
    const [a, b] = [i / stripes, (i + 1) / stripes];
    const paint = i % 2 ? other : color;
    k.sheet("fabric", paint, (u, t) => point(a + (b - a) * u, t), 1, 6);
    k.sheet("fabric", paint, (u, t) => {
      const [gx, gy, z] = point(a + (b - a) * u, 1);
      return [gx, gy, z - t * (hem + 0.05 * Math.sin(u * Math.PI))];
    }, 4, 1);
  }
}

/** A round table umbrella or beach parasol: eight curved panels in two colours, with a scalloped rim. */
export function parasol(k: Kit, [gx, gy, z]: At, color: string, { r = 1.15, height = 1.9, other = "#f8f0de", lean = 0.12, turn = 0 }: { r?: number; height?: number; other?: string; lean?: number; turn?: number } = {}) {
  k.place([gx, gy, z], [lean * Math.cos(turn), 0, lean * Math.sin(turn)], () => {
    k.tube("wood", "#d8c6a0", [[0, 0, -0.1], [0, 0, height + 0.06]], 0.032, 7);
    k.ball("paint", color, [0, 0, height + 0.09], 0.05, 7);
    const rise = r * 0.36;
    for (let i = 0; i < 8; i++) {
      const paint: Paint = i % 2 ? other : color;
      const [a, b] = [(i / 8) * Math.PI * 2, ((i + 1) / 8) * Math.PI * 2];
      // Seen from above, going clockwise runs left to right when looking at the middle.
      const point = (u: number, v: number): At => {
        const angle = b + (a - b) * u;
        const pull = 1 - 0.07 * Math.sin(u * Math.PI) * v;
        const out = v * r * pull;
        return [Math.cos(angle) * out, Math.sin(angle) * out, height - rise * v ** 1.7];
      };
      k.sheet("fabric", paint, point, 4, 5);
      k.sheet("fabric", paint, (u, v) => {
        const [x, y, h] = point(u, 1);
        return [x * (1 + v * 0.015), y * (1 + v * 0.015), h - v * (0.06 + 0.06 * Math.abs(Math.sin(u * Math.PI * 2)))];
      }, 8, 1);
      const tip = point(0, 1);
      k.tube("wood", "#cbb68c", [[0, 0, height - rise * 0.9], [tip[0] * 0.55, tip[1] * 0.55, height - rise * 0.62]], 0.012, 3);
    }
  });
}

/** A five-pointed star outline, for `Kit.cutout`. */
export const star = (r: number, inner = 0.42): Vec2[] =>
  arc(0, 0, 1, Math.PI / 2, Math.PI / 2 + Math.PI * 2 * 0.9, 9).map(([x, y], i): Vec2 => [x * r * (i % 2 ? inner : 1), y * r * (i % 2 ? inner : 1)]);
