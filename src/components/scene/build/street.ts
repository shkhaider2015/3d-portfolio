import { arc, type At, type Kit } from "../kit";
import { PAVEMENT } from "./ground";
import { sign } from "./props";

/* Street furniture along the roads: lamps, power poles with their wires, and signs. */

/** Lamps: where each stands, and which way its arm reaches (the road). */
const lamps: [gx: number, gy: number, east: number, south: number][] = [
  [2, 13.72, 0, 1], [9, 13.72, 0, 1], [21, 13.72, 0, 1], [34.5, 13.72, 0, 1],
  [5, 16.28, 0, -1], [12, 16.28, 0, -1], [24, 16.28, 0, -1], [30, 16.28, 0, -1],
  [15.72, 20, 1, 0], [18.28, 9, -1, 0], [15.72, 31, 1, 0],
  [24, 27.72, 0, 1], [6, 30.28, 0, -1], [12, 27.72, 0, 1], [34, 27.72, 0, 1],
];

function lamp(k: Kit, gx: number, gy: number, east: number, south: number) {
  const z = PAVEMENT;
  const dark = "#2c323c";
  const H = 2.75;
  k.cyl("paint", dark, [gx, gy, z], 0.095, 0.3, { top: 0.07, sides: 10 });
  k.tube("paint", dark, [[gx, gy, z + 0.28], [gx, gy, H - 0.35], [gx + east * 0.06, gy + south * 0.06, H - 0.12], [gx + east * 0.22, gy + south * 0.22, H + 0.03], [gx + east * 0.62, gy + south * 0.62, H + 0.1]], [0.05, 0.042, 0.038, 0.034, 0.03], 8);
  const [hx, hy] = [gx + east * 0.72, gy + south * 0.72];
  const [w, d] = [Math.abs(east) * 0.26 + 0.17, Math.abs(south) * 0.26 + 0.17];
  k.box("paint", dark, [hx - w / 2, hy - d / 2, H + 0.05], [w, d, 0.08]);
  k.box("glow", "#ffe0a6", [hx - w / 2 + 0.03, hy - d / 2 + 0.03, H + 0.025], [w - 0.06, d - 0.06, 0.03], 0);
  k.halo([hx, hy, H], 2.1, "#ffbf73");
  k.pool([hx, hy], 3.1, "#ffb469");
}

/** A concrete power pole; `along` is the direction its wires run. */
function powerPole(k: Kit, gx: number, gy: number, along: "x" | "y", transformer = false): At[] {
  const H = 4.5;
  k.cyl("concrete", "#b3aa9b", [gx, gy, 0], 0.095, H, { top: 0.062, sides: 8 });
  const out: At[] = [];
  const [ax, ay] = along === "y" ? [1, 0] : [0, 1];
  k.box("metal", "#7f858b", [gx - (ax ? 0.5 : 0.03), gy - (ay ? 0.5 : 0.03), H - 0.32], [ax ? 1 : 0.06, ay ? 1 : 0.06, 0.06], 0);
  for (const s of [-0.44, 0, 0.44]) {
    const top = s === 0 ? H : H - 0.26;
    k.lathe("gloss", "#7a4a32", [gx + ax * s, gy + ay * s, top], [[0.02, 0], [0.036, 0.02], [0.02, 0.045], [0.034, 0.065], [0.018, 0.1], [0, 0.11]], 7);
    out.push([gx + ax * s, gy + ay * s, top + 0.1]);
  }
  if (transformer) {
    k.box("metal", "#7f858b", [gx - 0.34, gy - 0.34, 2.72], [0.68, 0.68, 0.05], 0);
    k.box("paint", "#8d989c", [gx - 0.24, gy + 0.09, 2.77], [0.48, 0.32, 0.5]);
    for (let i = 0; i < 6; i++) k.box("paint", "#7c878b", [gx - 0.22 + i * 0.078, gy + 0.41, 2.8], [0.03, 0.07, 0.42], 0);
    for (const x of [-0.13, 0, 0.13]) k.cyl("gloss", "#7a4a32", [gx + x, gy + 0.25, 3.27], 0.026, 0.13, { sides: 6 });
  }
  return out;
}

/** Poles in a row with three sagging wires between each pair. */
function powerLine(k: Kit, spots: readonly [number, number][], along: "x" | "y", transformerAt: number) {
  let last: At[] | null = null;
  for (const [i, [gx, gy]] of spots.entries()) {
    const tops = powerPole(k, gx, gy, along, i === transformerAt);
    last?.forEach((from, w) => {
      const to = tops[w];
      k.tube("matte", "#23252a", Array.from({ length: 9 }, (_, j): At => {
        const t = j / 8;
        return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t - 0.42 * 4 * t * (1 - t)];
      }), 0.013, 3);
    });
    last = tops;
  }
}

/** A blue direction board over the pavement. */
function directionBoard(k: Kit, gx: number, gy: number, name: "way-north" | "way-south", turn: number) {
  k.place([gx, gy, PAVEMENT], turn, () => {
    for (const x of [-0.75, 0.75]) k.cyl("metal", "#9aa1a8", [x, 0, 0], 0.032, 2.1, { sides: 7 });
    k.box("metal", "#8d959c", [-0.98, 0.03, 1.48], [1.96, 0.02, 0.54], 0.005);
    sign(k, name, [0, 0.056, 1.75], { scale: 0.8 });
  });
}

/** A round speed limit sign. */
function speedSign(k: Kit, gx: number, gy: number, turn: number) {
  k.place([gx, gy, PAVEMENT], turn, () => {
    k.cyl("metal", "#9aa1a8", [0, -0.02, 0], 0.022, 1.7, { sides: 6 });
    k.cutout("paint", "#c22b30", [0, 0, 1.62], arc(0, 0, 0.2, 0, Math.PI * 2, 20).slice(1), 0.02);
    k.cutout("paint", "#f4f1ea", [0, 0.02, 1.62], arc(0, 0, 0.155, 0, Math.PI * 2, 20).slice(1), 0.004);
    for (const x of [-0.052, 0.052]) k.box("paint", "#23262b", [x - 0.034, 0.024, 1.56], [0.068, 0.004, 0.12], 0);
    for (const x of [-0.052, 0.052]) k.box("paint", "#f4f1ea", [x - 0.014, 0.028, 1.58], [0.028, 0.004, 0.08], 0);
  });
}

/** A steel litter bin on a post. */
function bin(k: Kit, gx: number, gy: number) {
  k.lathe("paint", "#2f7d5a", [gx, gy, PAVEMENT + 0.1], [[0, 0], [0.13, 0], [0.16, 0.36], [0.17, 0.38], [0.145, 0.38], [0.12, 0.08], [0, 0.08]], 12);
  k.cyl("metal", "#6d7278", [gx, gy, PAVEMENT], 0.03, 0.1, { sides: 6 });
}

export function street(k: Kit) {
  for (const [gx, gy, east, south] of lamps) lamp(k, gx, gy, east, south);
  powerLine(k, [[15.72, 0.5], [15.72, 6.6], [15.72, 12.6], [15.72, 17.4], [15.72, 23], [15.72, 27.3]], "y", 1);
  // Two short runs, with none in front of the university's entrance sign.
  powerLine(k, [[18.3, 27.74], [23.4, 27.74]], "x", -1);
  powerLine(k, [[31.3, 27.74], [35.6, 27.74]], "x", 0);
  directionBoard(k, 19.6, 13.74, "way-north", 0);
  directionBoard(k, 14.2, 27.74, "way-south", 0);
  speedSign(k, 26.6, 16.26, Math.PI / 2);
  speedSign(k, 18.24, 4.6, 0);
  for (const [gx, gy] of [[7.4, 13.72], [30.7, 13.72], [14.4, 16.28], [18.28, 25.2], [9.8, 27.72], [21.5, 30.28]]) bin(k, gx, gy);
}
