import { chaiStall, type Vec2 } from "@/lib/world";
import { arc, shade, type At, type Kit } from "../kit";
import { boulder, sandHeight } from "./ground";
import { passerBy, person } from "./people";
import { palm, tuft } from "./plants";
import { bulbs, crate, parasol, sign, stripedCloth } from "./props";

/* Sea View beach: palms, umbrellas, the chai stall, the camel, a sandcastle and a fishing boat. */

/** A spot on the sand. */
const on = (gx: number, gy: number, up = 0): At => [gx, gy, sandHeight(gx, gy) + up];

export const umbrellas: [gx: number, gy: number, color: string][] = [[4.5, 33.5, "#e63946"], [10.5, 34.6, "#e9b93a"], [18.9, 33.3, "#2a9d8f"]];

/** Stands near the water, one hand up holding the string, looking up north-east at the kite. */
export const kiteFlyer = { gx: 3.6, gy: 37.1, turn: Math.PI * 0.75 };

/** A slatted lounger with a striped towel over it; its head end points north before turning. */
function lounger(k: Kit, gx: number, gy: number, turn: number, color: string) {
  k.place(on(gx, gy), turn, () => {
    const wood = "#c09a68";
    for (const x of [-0.25, 0.21]) {
      k.box("wood", wood, [x, -0.3, 0.2], [0.04, 1.15, 0.05], 0.008);
      for (const y of [-0.2, 0.72]) k.box("wood", wood, [x, y, 0], [0.04, 0.05, 0.2], 0);
    }
    for (let i = 0; i < 10; i++) k.box("wood", k.vary(wood), [-0.25, -0.26 + i * 0.112, 0.25], [0.5, 0.085, 0.02], 0);
    k.place([0, -0.28, 0.26], [-0.85, 0, 0], () => {
      for (let i = 0; i < 6; i++) k.box("wood", k.vary(wood), [-0.25, -0.01, 0.02 + i * 0.1], [0.5, 0.025, 0.08], 0);
    });
    // Towel: up the back rest and along the seat.
    const line: Vec2[] = [[-0.6, 0.67], [-0.45, 0.5], [-0.27, 0.295], [0.1, 0.285], [0.5, 0.285], [0.74, 0.285], [0.84, 0.24], [0.86, 0.12]];
    k.sheet("fabric", (_, v) => (Math.floor(v * 14) % 2 ? "#f8f0de" : color), (u, v) => {
      const s = v * (line.length - 1);
      const i = Math.min(line.length - 2, Math.floor(s));
      const [a, b] = [line[i], line[i + 1]];
      return [-0.2 + u * 0.4, a[0] + (b[0] - a[0]) * (s - i), a[1] + (b[1] - a[1]) * (s - i) + 0.012];
    }, 1, 28);
  });
}

function chai(k: Kit) {
  const { gx, gy, w, d } = chaiStall;
  const z = sandHeight(gx + 1, gy + 1);
  k.place([gx, gy, z], 0, () => {
    const red = "#c22b30";
    k.box("wood", "#a5794a", [-0.1, -0.1, 0], [w + 0.2, d + 0.2, 0.1]);
    // Painted counter on two sides, open at the back.
    for (let x = 0; x < w - 0.01; x += 0.22) k.box("wood", k.vary("#e8883e", 0.1), [x + 0.004, d - 0.1, 0.1], [0.212, 0.07, 0.78], 0);
    for (let y = 0.4; y < d - 0.1; y += 0.2) for (const x of [0, w - 0.07]) k.box("wood", k.vary("#e8883e", 0.1), [x, y, 0.1], [0.07, 0.192, 0.78], 0);
    k.box("wood", "#8a5f3e", [-0.06, d - 0.36, 0.88], [w + 0.12, 0.46, 0.05]);
    for (const x of [-0.06, w - 0.22]) k.box("wood", "#8a5f3e", [x, 0.4, 0.88], [0.28, d - 0.76, 0.05]);
    k.box("paint", "#ffd166", [0, d - 0.025, 0.66], [w, 0.012, 0.07], 0);
    for (const x of [0.02, w - 0.1]) for (const y of [0.04, d - 0.12]) k.box("wood", "#6b4a30", [x, y, 0.1], [0.08, 0.08, 1.8]);
    for (let x = 0; x < w - 0.01; x += 0.22) k.box("wood", k.vary("#9a7148"), [x + 0.004, 0, 0.1], [0.212, 0.05, 1.7], 0);
    stripedCloth(k, (u, t) => [-0.28 + u * (w + 0.56), -0.22 + t * (d + 0.62), 1.98 - 0.26 * t + 0.05 * Math.sin(t * Math.PI)], w, red, "#fbe9c6", 0.1);
    k.box("wood", "#4a3324", [w / 2 - 1.04, d + 0.36, 1.74], [2.08, 0.05, 0.52]);
    sign(k, "chai", [w / 2, d + 0.416, 2.0], { lit: true });
    for (const x of [0.3, w - 0.3]) k.tube("wood", "#6b4a30", [[x, d + 0.36, 2.1], [x, d - 0.08, 1.84]], 0.02, 4);

    // Stove with a steaming kettle, pans, glasses and biscuit jars.
    k.box("metal", "#8b9096", [0.12, d - 0.32, 0.93], [0.62, 0.34, 0.1]);
    k.ball("glow", "#ff9a4d", [0.3, d - 0.15, 1.035], [0.09, 0.09, 0.012], 8);
    kettle(k, [0.3, d - 0.15, 1.03], 1.25);
    k.lathe("metal", "#b9c0c6", [0.58, d - 0.15, 1.03], [[0, 0], [0.1, 0], [0.115, 0.13], [0.12, 0.135], [0.1, 0.12], [0, 0.11]], 14);
    for (const [i, c] of ["#c98d4f", "#e9c46a", "#b5703a"].entries()) {
      k.cyl("matte", c, [1.32 + i * 0.22, d - 0.2, 0.935], 0.072, 0.13, { sides: 12 });
      k.lathe("clear", "#eaf4f4", [1.32 + i * 0.22, d - 0.2, 0.93], [[0.085, 0], [0.085, 0.2], [0.06, 0.23]], 12);
      k.cyl("paint", red, [1.32 + i * 0.22, d - 0.2, 1.155], 0.07, 0.035, { sides: 12 });
    }
    for (let i = 0; i < 6; i++) glass(k, [0.88 + (i % 3) * 0.1, d - 0.24 + Math.floor(i / 3) * 0.12, 0.93]);
    k.ball("glow", "#ffe2a8", [w / 2, d - 0.2, 1.72], 0.045, 8);
    k.halo([w / 2, d - 0.2, 1.7], 1.3, "#ffb765");
    k.pool([w / 2, d + 0.35], 2.7, "#ffb469");
  });
  person(k, [gx + 1.25, gy + 0.7, z + 0.1], 0, { top: "#ece5d6", cap: "#f1ece0", pose: "reach" });

  // Stools and a low table outside, with regulars.
  const table: At = on(gx + 0.95, gy + 2.62);
  k.cyl("wood", "#8a5f3e", [table[0], table[1], table[2] + 0.34], 0.3, 0.04, { sides: 16 });
  for (let i = 0; i < 3; i++) k.tube("wood", "#6b4a30", [[table[0], table[1], table[2] + 0.34], [table[0] + Math.cos(i * 2.1) * 0.22, table[1] + Math.sin(i * 2.1) * 0.22, table[2]]], 0.02, 4);
  kettle(k, [table[0] - 0.08, table[1] - 0.05, table[2] + 0.38], 0.9);
  for (const [dx, dy] of [[0.13, 0.05], [0.02, 0.16], [0.17, -0.12]]) glass(k, [table[0] + dx, table[1] + dy, table[2] + 0.38]);
  const seats: [number, number, number, string][] = [[-0.62, 0.05, Math.PI / 2, "#2f7f86"], [0.62, -0.1, -Math.PI / 2, "#d9d2c2"], [0.1, 0.62, Math.PI, "#c9b48a"]];
  for (const [dx, dy, turn, top] of seats) {
    const [sx, sy] = [gx + 0.95 + dx, gy + 2.62 + dy];
    const seat = on(sx, sy);
    k.cyl("fabric", "#b98a56", seat, 0.15, 0.32, { top: 0.17, sides: 12 });
    k.cyl("fabric", "#c9455a", [sx, sy, seat[2] + 0.32], 0.165, 0.03, { sides: 12 });
    person(k, seat, turn, { top, legs: top, pose: "sit" });
  }
  crate(k, on(gx - 0.55, gy + 1.3), undefined, 0.2);
  crate(k, on(gx - 0.5, gy + 1.28, 0.3), undefined, -0.1);
  // Lights from the stall out to a pole.
  const pole = on(gx + 3.35, gy + 2.6);
  k.cyl("wood", "#6b4a30", pole, 0.04, 2.1, { sides: 7 });
  bulbs(k, [gx + w + 0.2, gy + d + 0.3, z + 1.75], [pole[0], pole[1], pole[2] + 2.05], 7);
}

function kettle(k: Kit, [x, y, z]: At, s: number) {
  const steel = "#c4c9ce";
  k.lathe("metal", steel, [x, y, z], [[0, 0], [0.11 * s, 0], [0.125 * s, 0.05 * s], [0.085 * s, 0.16 * s], [0.05 * s, 0.175 * s], [0.02 * s, 0.2 * s], [0, 0.215 * s]], 14);
  k.tube("metal", steel, [[x + 0.1 * s, y, z + 0.06 * s], [x + 0.18 * s, y, z + 0.13 * s], [x + 0.21 * s, y, z + 0.2 * s]], [0.028 * s, 0.018 * s, 0.013 * s], 6);
  k.tube("matte", "#26282d", [[x - 0.09 * s, y, z + 0.14 * s], [x - 0.07 * s, y, z + 0.27 * s], [x + 0.05 * s, y, z + 0.27 * s], [x + 0.07 * s, y, z + 0.14 * s]], 0.011 * s, 5);
}

/** A small glass of milky tea. */
function glass(k: Kit, [x, y, z]: At) {
  k.cyl("matte", "#b5743a", [x, y, z + 0.004], 0.027, 0.055, { top: 0.03, sides: 8 });
  k.cyl("clear", "#ffffff", [x, y, z], 0.03, 0.085, { top: 0.036, sides: 8, open: true });
}

/** The camel, facing east, in full festival dress. */
function camel(k: Kit, gx: number, gy: number, turn: number) {
  k.place(on(gx, gy), turn, () => {
    const hide = "#c29258";
    const dark = "#8d6435";
    k.ball("matte", hide, [0, 0, 1.3], [0.72, 0.31, 0.36], 14);
    k.ball("matte", hide, [0.42, 0, 1.3], [0.36, 0.27, 0.34], 12);
    k.ball("matte", hide, [-0.5, 0, 1.28], [0.34, 0.27, 0.32], 12);
    k.ball("matte", hide, [-0.04, 0, 1.66], [0.36, 0.2, 0.3], 12);
    for (const [x, y, step] of [[0.46, 0.15, 0.1], [0.46, -0.15, -0.08], [-0.52, 0.15, -0.06], [-0.52, -0.15, 0.12]]) {
      const back = x < 0 ? -0.07 : 0.03;
      k.tube("matte", hide, [[x, y, 1.2], [x + back, y, 0.92], [x + step * 0.3 + back * 0.3, y, 0.62], [x + step, y, 0.3], [x + step, y, 0.08]], [0.16, 0.115, 0.07, 0.05, 0.052], 9);
      k.ball("matte", dark, [x + step, y, 0.62], [0.066, 0.066, 0.06], 7);
      k.ball("matte", dark, [x + step + 0.03, y, 0.045], [0.095, 0.08, 0.05], 8);
    }
    // Neck in a long S, then the head.
    k.tube("matte", hide, [[0.62, 0, 1.32], [0.86, 0, 1.24], [1.06, 0, 1.36], [1.13, 0, 1.66], [1.13, 0, 1.98], [1.18, 0, 2.16]], [0.24, 0.19, 0.145, 0.11, 0.095, 0.1], 11);
    k.ball("matte", hide, [1.24, 0, 2.2], [0.17, 0.115, 0.125], 11);
    k.ball("matte", hide, [1.42, 0, 2.13], [0.15, 0.085, 0.085], 10);
    k.ball("matte", dark, [1.53, 0, 2.11], [0.055, 0.075, 0.065], 8);
    for (const s of [-1, 1]) {
      k.ball("gloss", "#1b130c", [1.29, s * 0.1, 2.235], 0.022, 7);
      k.ball("matte", hide, [1.13, s * 0.11, 2.31], [0.035, 0.025, 0.07], 7);
      k.tube("fabric", "#c22b30", [[1.4, s * 0.09, 2.13], [1.2, s * 0.12, 2.12], [0.75, s * 0.24, 1.5]], 0.012, 4);
    }
    k.lathe("fabric", "#c22b30", [1.13, 0, 1.78], [[0.115, 0], [0.12, 0.03], [0.112, 0.06]], 12);
    for (let i = 0; i < 8; i++) k.ball("fabric", ["#f6c445", "#2a9d8f", "#e76f9a"][i % 3], [1.13 + Math.cos(i * 0.785) * 0.12, Math.sin(i * 0.785) * 0.12, 1.75], 0.028, 5);
    k.tube("matte", dark, [[-0.8, 0, 1.36], [-0.92, 0, 1.1], [-0.93, 0, 0.86]], [0.045, 0.026, 0.02], 6);
    k.ball("matte", dark, [-0.93, 0, 0.8], [0.04, 0.04, 0.09], 6);

    // Saddle cloth in bands, with a fringe, a seat and pompoms.
    const bands = ["#c22b30", "#f6c445", "#1f7f86", "#f6c445", "#c22b30", "#5b3b8c", "#c22b30"];
    for (const s of [-1, 1]) {
      k.sheet("fabric", (_, v) => bands[Math.min(6, Math.floor(v * 7))], (u, v) => {
        const a = v * 1.75;
        const x = (u - 0.5) * (0.86 + v * 0.1);
        return [s > 0 ? x : -x, s * (0.05 + Math.sin(Math.min(a, 1.5)) * 0.31), 1.98 - (1 - Math.cos(Math.min(a, 1.35))) * 0.5 - Math.max(0, a - 1.1) * 0.46 - Math.abs(x) * 0.34 * (1 - v)];
      }, 8, 21);
      for (let i = 0; i < 9; i++) k.cyl("fabric", bands[i % 7], [-0.42 + i * 0.105, s * 0.36, 1.16], 0.024, 0.1, { top: 0.01, sides: 5 });
    }
    k.ball("fabric", "#8f1f2b", [-0.04, 0, 2.0], [0.32, 0.22, 0.1], 10);
    for (const x of [-0.32, 0.24]) k.tube("wood", "#6b4a30", [[x, -0.16, 1.9], [x, 0, 2.2], [x, 0.16, 1.9]], 0.026, 5);
    k.ball("fabric", "#f6c445", [0.24, 0, 2.24], 0.055, 7);
  });
}

function sandcastle(k: Kit, gx: number, gy: number) {
  k.place(on(gx, gy, -0.03), 0.3, () => {
    const sand: readonly [number, number, number] = [0.92, 0.72, 0.47];
    k.lathe("sand", sand, [0, 0, 0], [[0.78, 0], [0.62, 0.07], [0.56, 0.08]], 18);
    k.box("sand", sand, [-0.42, -0.42, 0.04], [0.84, 0.84, 0.26], 0.04);
    for (let i = 0; i < 5; i++) for (const [x, y] of [[-0.4 + i * 0.18, 0.36], [-0.4 + i * 0.18, -0.42], [0.36, -0.4 + i * 0.18], [-0.42, -0.4 + i * 0.18]]) k.box("sand", sand, [x, y, 0.3], [0.09, 0.07, 0.07], 0.01);
    const turret = (x: number, y: number, r: number, h: number) => {
      k.lathe("sand", sand, [x, y, 0.04], [[r * 1.12, 0], [r, h * 0.85], [r * 1.18, h * 0.88], [r * 1.18, h], [r, h], [0, h + r * 1.6]], 12);
    };
    for (const [x, y] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) turret(x, y, 0.13, 0.42);
    turret(0, 0, 0.2, 0.62);
    k.box("matte", "#5d4426", [-0.07, 0.415, 0.05], [0.14, 0.02, 0.17], 0);
    k.tube("wood", "#8a5f3e", [[0, 0, 0.9], [0, 0, 1.24]], 0.01, 4);
    k.quad("fabric", "#e63946", [[0, 0, 1.24], [0.2, 0.02, 1.2], [0.2, 0.02, 1.13], [0, 0, 1.1]]);
  });
  // Bucket and spade
  const [bx, by, bz] = on(gx + 0.95, gy + 0.35);
  k.lathe("paint", "#2f86c9", [bx, by, bz], [[0, 0], [0.085, 0], [0.12, 0.19], [0.13, 0.2], [0.11, 0.18], [0, 0.03]], 12);
  k.tube("paint", "#f4f0e4", [[bx - 0.12, by, bz + 0.19], [bx - 0.05, by, bz + 0.3], [bx + 0.05, by, bz + 0.3], [bx + 0.12, by, bz + 0.19]], 0.008, 4);
  k.place([bx + 0.32, by - 0.12, bz + 0.03], [1.45, 0.8, 0], () => {
    k.cyl("paint", "#e9c46a", [0, 0, 0.12], 0.014, 0.26, { sides: 5 });
    k.box("paint", "#e63946", [-0.05, -0.008, -0.02], [0.1, 0.016, 0.15], 0.005);
  });
}

function beachBall(k: Kit, gx: number, gy: number) {
  const colors = ["#f5efe6", "#e63946", "#f5efe6", "#2f86c9", "#f5efe6", "#f2b632"];
  k.place(on(gx, gy, 0.24), [0.5, 0.3, 0.4], () => {
    for (let i = 0; i < 6; i++) {
      k.sheet("paint", colors[i], (u, v) => {
        const a = -((i + u) / 6) * Math.PI * 2;
        const p = v * Math.PI;
        return [Math.cos(a) * Math.sin(p) * 0.25, Math.sin(a) * Math.sin(p) * 0.25, Math.cos(p) * 0.25];
      }, 4, 10);
    }
  });
}

/** A painted fishing boat hauled up on the sand, bow towards the west. */
function fishingBoat(k: Kit, gx: number, gy: number, turn: number) {
  k.place(on(gx, gy, 0.02), [0.06, turn, 0], () => {
    const L = 1.45;
    // Half width and sheer line along the hull, from stern (t = 0) to bow (t = 1).
    const half = (t: number) => 0.47 * Math.min(1, 0.72 + t * 1.2) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.42) / 0.58) ** 2.2));
    const rim = (t: number) => 0.5 + 0.28 * t ** 2.6 + 0.07 * (1 - t) ** 3;
    const x = (t: number) => L - t * L * 2 - Math.max(0, t - 0.85) * 0.5;
    const shell = (s: number, inside: boolean) => (u: number, v: number): At => {
      const t = u;
      const w = half(t) - (inside ? 0.045 : 0);
      const belly = Math.cos((v * Math.PI) / 2) ** 0.55;
      return [x(t), s * Math.max(0, w) * belly, rim(t) * (1 - v) + (inside ? 0.08 : 0.02) * v + 0.16 * t ** 5 * v];
    };
    const paint = (_: number, v: number) => (v < 0.17 ? "#f6c445" : v < 0.34 ? "#c22b30" : v > 0.8 ? "#1f3f5c" : "#1f8f86");
    for (const s of [-1, 1]) {
      const [outer, inner] = [shell(s, false), shell(s, true)];
      // Seen from its own side, the north flank runs the other way.
      k.sheet("paint", s > 0 ? (u, v) => paint(u, v) : (u, v) => paint(u, v), (u, v) => outer(s > 0 ? 1 - u : u, v), 22, 12);
      k.sheet("wood", "#a87c4c", (u, v) => inner(s > 0 ? u : 1 - u, v), 22, 8);
      k.tube("paint", "#f4f0e4", Array.from({ length: 15 }, (_, i): At => { const t = i / 14; return [x(t), s * Math.max(0, half(t) - 0.02), rim(t) + 0.01]; }), 0.03, 6);
      // An eye painted near the bow.
      const eye = outer(0.86, 0.26);
      k.ball("paint", "#f4f0e4", [eye[0], eye[1] + s * 0.012, eye[2]], [0.06, 0.016, 0.045], 8);
      k.ball("paint", "#17191d", [eye[0], eye[1] + s * 0.024, eye[2]], [0.026, 0.014, 0.026], 6);
    }
    k.box("wood", "#8a5f3e", [L - 0.03, -half(0) + 0.02, 0.1], [0.05, half(0) * 2 - 0.04, rim(0) - 0.08]);
    for (const t of [0.22, 0.46, 0.68]) k.box("wood", k.vary("#b98a56"), [x(t) - 0.08, -half(t) + 0.03, 0.34], [0.16, half(t) * 2 - 0.06, 0.035]);
    // Mast with its red sail furled along the yard, stays, oars and a heap of net.
    const mx = x(0.56);
    k.tube("wood", "#8a5f3e", [[mx, 0, 0.08], [mx, 0, 2.05]], [0.045, 0.026], 7);
    k.tube("wood", "#8a5f3e", [[mx - 0.62, 0, 1.0], [mx + 0.72, 0, 1.86]], 0.02, 5);
    const along = (t: number, sag = 0): At => [mx - 0.58 + t * 1.24, 0.045, 0.98 + t * 0.8 - sag];
    k.tube("fabric", "#c9332f", Array.from({ length: 21 }, (_, i) => along(i / 20, 0.07 + 0.012 * (i % 2))), Array.from({ length: 21 }, (_, i) => (0.035 + 0.05 * Math.sin((i / 20) * Math.PI) ** 0.6) * (i % 4 ? 1 : 0.72)), 9);
    for (let i = 1; i < 5; i++) k.tube("fabric", "#e8dcc0", Array.from({ length: 9 }, (_, j): At => { const [x0, y0, z0] = along(i / 5, 0.035); const a = (j / 8) * Math.PI * 2; return [x0, y0 + Math.cos(a) * 0.075, z0 + Math.sin(a) * 0.09]; }), 0.01, 4);
    // A pennant at the masthead.
    k.sheet("fabric", (_, v) => (v < 0.5 ? "#f6c445" : "#2a9d8f"), (u, v) => [mx + 0.02 + u * 0.42, Math.sin(u * 5) * 0.04, 2.02 - 0.09 * u - v * 0.18 * (1 - u)], 8, 2);
    for (const p of [[x(0.97), 0, 0.78], [L, 0.3, 0.55], [L, -0.3, 0.55]] as At[]) k.tube("matte", "#d9cba8", [[mx, 0, 2.0], p], 0.007, 3);
    k.tube("wood", "#c59a63", [[L - 0.2, 0.2, 0.44], [x(0.7), 0.1, 0.52]], 0.018, 5);
    k.tube("wood", "#c59a63", [[L - 0.25, 0.1, 0.44], [x(0.72), 0, 0.52]], 0.018, 5);
    for (let i = 0; i < 9; i++) k.tube("fabric", k.vary("#5f8f8a"), Array.from({ length: 7 }, (_, j): At => [L - 0.45 + Math.cos(j * 1.05 + i) * k.between(0.1, 0.22), -0.1 + Math.sin(j * 1.05 + i) * k.between(0.08, 0.18), 0.4 + i * 0.012]), 0.014, 4);
    for (const [dx, dy] of [[-0.6, 0.16], [-0.42, -0.2]]) k.ball("paint", "#f08a24", [L + dx, dy, 0.44], 0.05, 8);
    // Props to keep it upright.
    for (const s of [-1, 1]) k.tube("wood", "#7a5134", [[0.3, s * 0.46, 0.3], [0.34, s * 0.72, -0.02]], 0.03, 5);
  });
  // A rope to an anchor in the sand.
  const [ax, ay] = [gx - 2.15, gy + 0.6];
  k.tube("fabric", "#d9cba8", [[gx - 1.5, gy + 0.05, sandHeight(gx - 1.5, gy) + 0.72], [gx - 1.75, gy + 0.3, sandHeight(gx - 1.75, gy) + 0.1], [ax + 0.1, ay - 0.05, sandHeight(ax, ay) + 0.03], [ax, ay, sandHeight(ax, ay) + 0.03]], 0.016, 5);
  k.place(on(ax, ay, 0.04), [1.3, 0.8, 0], () => {
    k.cyl("metal", "#4a5057", [0, 0, 0], 0.02, 0.42, { sides: 6 });
    k.tube("metal", "#4a5057", arc(0, 0.16, 0.17, Math.PI * 1.1, Math.PI * 1.9, 8).map(([x, z]): At => [x, 0, z]), 0.022, 5);
  });
}

function shells(k: Kit) {
  // Starfish, shells, footprints of driftwood and weed near the water.
  for (let i = 0; i < 34; i++) {
    const [x, y] = [k.between(0.6, 22.4), k.between(36, 39.2)];
    if (x > 15.8 && x < 18.2) continue;
    const [gx, gy, z] = on(x, y);
    if (i % 5 === 0) k.place([gx, gy, z + 0.012], [-Math.PI / 2, k.between(0, 3), 0], () => k.cutout("matte", k.vary("#d9774b"), [0, 0, 0], arc(0, 0, 1, 0, Math.PI * 1.8, 9).map(([a, b], j): Vec2 => [a * (j % 2 ? 0.04 : 0.1), b * (j % 2 ? 0.04 : 0.1)]), 0.02));
    else k.ball("matte", k.vary("#f1e6d6", 0.15), [gx, gy, z + 0.01], [k.between(0.03, 0.055), k.between(0.025, 0.045), 0.02], 6);
  }
  for (const [x, y, t] of [[3.3, 37.3, 0.4], [12.9, 37.0, -0.3]] as const) {
    k.place(on(x, y, 0.05), t, () => {
      k.tube("bark", "#b9a78c", [[-0.55, 0, 0.02], [-0.1, 0.05, 0.05], [0.4, 0, 0.02], [0.62, -0.1, 0.1]], [0.05, 0.06, 0.05, 0.02], 6);
      k.tube("bark", "#b9a78c", [[0.1, 0.03, 0.04], [0.26, 0.2, 0.16]], [0.03, 0.012], 5);
    });
  }
  for (const [x, y, r] of [[22.7, 37.0, 0.32], [22.2, 37.6, 0.22], [1.2, 36.7, 0.26]]) boulder(k, on(x, y, r * 0.2), r);
}

export function beach(k: Kit) {
  palm(k, 2, 31.2, { height: 3.5, lean: 0.7, turn: 0.4 });
  palm(k, 7, 31.0, { height: 3.1, lean: 0.55, turn: 2.6 });
  palm(k, 4.6, 30.9, { height: 3.7, lean: 0.5, turn: 5.6 });
  palm(k, 20, 31.1, { height: 3.3, lean: 0.8, turn: 2.9 });
  palm(k, 1.55, 32.1, { height: 2.4, lean: 0.6, turn: 3.6, scale: 0.9 });
  palm(k, 21.3, 32.0, { height: 2.6, lean: 0.4, turn: 0.2, scale: 0.9 });

  for (const [x, y, color] of umbrellas) {
    parasol(k, on(x, y), color, { r: 1.2, height: 1.95, turn: 0.5 });
    lounger(k, x - 0.55, y + 0.45, -0.12, color === "#e9b93a" ? "#2a9d8f" : "#e9b93a");
    lounger(k, x + 0.62, y + 0.4, 0.1, shade(color, 1.05));
  }
  chai(k);
  camel(k, 14.0, 33.9, 0.12);
  person(k, on(15.35, 34.45), -1.2, { top: "#d9d2c2", cap: "#c22b30", pose: "stand" });
  sandcastle(k, 6.8, 35.0);
  beachBall(k, 12.35, 33.0);
  fishingBoat(k, 20.9, 35.2, 0.12);
  shells(k);

  // Children by the castle, walkers along the water, someone at the end of the boardwalk.
  person(k, on(6.1, 35.55), 2.4, { top: "#e63946", legs: "#2f5fa3", short: true, scale: 0.72, pose: "reach" });
  person(k, on(7.55, 34.4), -0.9, { top: "#f2b632", legs: "#46505e", short: true, scale: 0.68 });
  passerBy(k, on(8.9, 37.6), 1.4);
  passerBy(k, on(9.45, 37.8), 1.55);
  // The kite flyer; the kite itself moves (`Ambient.tsx`).
  person(k, on(kiteFlyer.gx, kiteFlyer.gy), kiteFlyer.turn, { top: "#e9e2d2", cap: "#c22b30", pose: "wave" });
  passerBy(k, [17.3, 40.9, 0.17], 0.2);
  passerBy(k, [16.75, 36.2, 0.17], 0.1);
  passerBy(k, on(19.2, 37.8), 0.3);
  // A fisherman seeing to his boat.
  person(k, on(21.45, 36.0), Math.PI, { top: "#c9b48a", legs: "#46505e", short: true, cap: "#f1ece0", pose: "reach" });
  for (let i = 0; i < 26; i++) {
    const x = k.between(0.6, 22.6);
    if (x < 15.6 || x > 18.4) tuft(k, x, k.between(30.7, 31.1), k.between(0.2, 0.34), 0.06);
  }
}
