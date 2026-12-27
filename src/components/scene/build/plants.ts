import { leafRect, type LeafTile } from "../leaves";
import type { At, Kit, Paint } from "../kit";
import type { Vec3 } from "@/lib/world";

/*
 * Plants are built from cards: flat cut-out sprays facing every way. Each card is shaded as
 * part of the whole crown (its normal points out from the middle), and darker towards the
 * bottom and the inside, which is what makes a crown look full.
 */

/** One card with its middle at `at`, facing `yaw` and tipped back by `tip`. */
function card(k: Kit, tile: LeafTile, color: Paint, [gx, gy, z]: At, size: number, yaw: number, tip: number, normal: Vec3) {
  const [c, s] = [Math.cos(yaw) * size * 0.5, Math.sin(yaw) * size * 0.5];
  const lift = Math.cos(tip) * size * 0.5;
  const [lx, ly] = [Math.sin(yaw) * Math.sin(tip) * size * 0.5, -Math.cos(yaw) * Math.sin(tip) * size * 0.5];
  k.quad("leaf", color, [[gx - c + lx, gy - s + ly, z + lift], [gx + c + lx, gy + s + ly, z + lift], [gx + c - lx, gy + s - ly, z - lift], [gx - c - lx, gy - s - ly, z - lift]], leafRect(tile), normal);
}

/** A rounded mass of leaves with radii [east, south, up]. */
export function crown(k: Kit, [cx, cy, cz]: At, [rx, ry, rz]: Vec3, { cards = 46, size = 0.7, tile = "spray", tint = 1, bloom = 0 }: { cards?: number; size?: number; tile?: LeafTile; tint?: number; bloom?: number } = {}) {
  // A dark core keeps the sky from showing through and gives a solid shadow. Shaded inner leaves hide it.
  k.ball("matte", [0.03 * tint, 0.056 * tint, 0.017 * tint], [cx, cy, cz], [rx * 0.56, ry * 0.56, rz * 0.56], 7);
  const inner = Math.round(cards * 0.42);
  for (let j = 0; j < cards + inner; j++) {
    const deep = j >= cards;
    const [i, n] = deep ? [j - cards, inner] : [j, cards];
    // Spread evenly over the ball (golden-angle spiral), pushed in and out a little.
    const up = 1 - (2 * (i + 0.5)) / n;
    const around = i * 2.39996 + k.between(-0.3, 0.3);
    const flat = Math.sqrt(1 - up * up);
    const r = deep ? k.between(0.52, 0.64) : k.between(0.74, 0.98);
    const [x, y] = [Math.cos(around) * flat, Math.sin(around) * flat];
    const light = (0.62 + 0.48 * ((up + 1) / 2) + k.between(-0.1, 0.1)) * tint * (deep ? 0.5 : 1);
    const warm = k.between(0.9, 1.16);
    const l = Math.hypot(x / rx, up / rz, y / ry);
    const kind = !deep && k.random() < bloom ? "bloom" : tile;
    card(k, kind, [light * warm, light, light * 0.86], [cx + x * rx * r, cy + y * ry * r, cz + up * rz * r], size * k.between(0.8, 1.2), k.between(0, Math.PI), k.between(-0.7, 0.7), [x / rx / l, up / rz / l + 0.25, y / ry / l]);
  }
}

/** A street tree: a leaning trunk, a few limbs and three or four crowns of leaves. */
export function tree(k: Kit, gx: number, gy: number, { scale = 1, bloom = 0, tint = 1 }: { scale?: number; bloom?: number; tint?: number } = {}) {
  k.place([gx, gy, 0], k.between(0, Math.PI * 2), () => {
    const lean = k.between(0.04, 0.14);
    const top: At = [lean, 0, 1.05];
    k.tube("bark", "#8a6a4c", [[0, 0, -0.05], [lean * 0.2, 0.02, 0.35], [lean * 0.6, -0.01, 0.75], top], [0.15, 0.105, 0.088, 0.075], 8);
    // Roots spreading into the soil.
    for (let i = 0; i < 4; i++) {
      const a = i * 1.6 + 0.3;
      k.tube("bark", "#7d5f43", [[Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0.14], [Math.cos(a) * 0.24, Math.sin(a) * 0.24, -0.01]], [0.05, 0.02], 5);
    }
    const lobes: [At, number][] = [
      [[lean, 0, 1.72], 0.68],
      [[lean + 0.42, 0.24, 1.42], 0.5],
      [[lean - 0.4, 0.2, 1.46], 0.52],
      [[lean - 0.02, -0.42, 1.5], 0.5],
    ];
    for (const [centre, r] of lobes) {
      k.tube("bark", "#80624a", [top, [(top[0] + centre[0]) / 2, (top[1] + centre[1]) / 2 + 0.03, centre[2] - r * 0.55], centre], [0.055, 0.036, 0.02], 5);
      crown(k, centre, [r, r, r * 0.82], { cards: Math.round(58 * r), size: 0.62, bloom, tint });
    }
  }, scale);
}

/** A coconut palm: a curved, ringed trunk and drooping fronds. */
export function palm(k: Kit, gx: number, gy: number, { height = 3.3, lean = 0.5, turn = 0, scale = 1 }: { height?: number; lean?: number; turn?: number; scale?: number } = {}) {
  k.place([gx, gy, 0], turn, () => {
    const steps = 15;
    const spine = (t: number): At => [lean * t * t, 0.05 * Math.sin(t * 3), height * t];
    const path: At[] = [];
    const radii: number[] = [];
    // The radius steps in and out to form the rings left by old fronds.
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const r = 0.15 - 0.075 * t ** 0.6 + (i === 0 ? 0.07 : 0);
      path.push(spine(t));
      radii.push(r * 0.92);
      if (i < steps) {
        path.push(spine(t + 0.82 / steps));
        radii.push(r * 1.1);
      }
    }
    k.tube("bark", "#a08464", path, radii, 8);
    const [tx, ty, tz] = spine(1);
    k.ball("bark", "#7d6a45", [tx, ty, tz], [0.13, 0.13, 0.17], 7);
    for (let i = 0; i < 5; i++) k.ball("matte", k.vary("#6f5a2c", 0.2), [tx + Math.cos(i * 1.3) * 0.14, ty + Math.sin(i * 1.3) * 0.14, tz - 0.1], 0.082, 7);

    const [u0, v0, u1, v1] = leafRect("frond");
    const mid = (u0 + u1) / 2;
    const fronds = 17;
    for (let i = 0; i < fronds; i++) {
      const old = i >= fronds - 3; // a few dry ones hang down
      const a = i * 2.39996;
      const pitch = old ? -0.55 : 0.95 - (i / fronds) * 1.0;
      const length = k.between(1.45, 1.8) * (old ? 0.8 : 1);
      const light = old ? 0.8 : k.between(0.78, 1.15);
      const color: Paint = old ? [0.95, 0.62, 0.3] : [light * 0.95, light, light * 0.8];
      const [c, s] = [Math.cos(a), Math.sin(a)];
      // The rib arcs out and down; each half of the frond folds up from it like a shallow V.
      const rib = (t: number) => {
        const droop = pitch * t - (old ? 0.5 : 1.15) * t * t;
        return { out: length * t * (1 - 0.16 * t), z: tz + 0.08 + length * droop * 0.62 };
      };
      for (const side of [-1, 1]) {
        k.sheet(
          "leaf",
          color,
          (u, v) => {
            const { out, z } = rib(v);
            const wide = 0.31 * u * side;
            return [tx + c * out - s * wide, ty + s * out + c * wide, z + u * 0.1 - u * u * 0.16];
          },
          2,
          7,
          { uv: [mid, v0, side > 0 ? u1 : u0, v1] },
        );
      }
    }
  }, scale);
}

/** Two crossed cards of grass. */
export function tuft(k: Kit, gx: number, gy: number, size = 0.26, z = 0) {
  const turn = k.between(0, Math.PI);
  const light = k.between(0.75, 1.1);
  for (const a of [turn, turn + Math.PI / 2]) card(k, "blades", [light, light, light * 0.8], [gx, gy, z + size * 0.46], size, a, 0, [0, 1, 0]);
}

/** A clipped hedge, leafy on every side. */
export function hedge(k: Kit, [gx, gy, z]: At, [w, d, h]: At) {
  k.box("matte", [0.03, 0.058, 0.018], [gx + 0.05, gy + 0.05, z], [w - 0.1, d - 0.1, h - 0.05], 0);
  const n = Math.round((w + d) * h * 34 + w * d * 26);
  for (let i = 0; i < n; i++) {
    const top = k.random() < (w * d) / (w * d + (w + d) * h * 1.4);
    const south = k.random() < w / (w + d);
    const [x, y, v] = top ? [k.random() * w, k.random() * d, h] : south ? [k.random() * w, d, k.random() * h] : [w, k.random() * d, k.random() * h];
    const light = (0.62 + 0.4 * (v / h)) * k.between(0.88, 1.12);
    card(k, "spray", [light, light, light * 0.82], [gx + x, gy + y, z + v], 0.26, k.between(0, Math.PI), k.between(-0.9, 0.9), top ? [0, 1, 0] : south ? [0, 0.4, 0.92] : [0.92, 0.4, 0]);
  }
}

/** A bed of flowers in one or more colours. */
export function flowerBed(k: Kit, [gx, gy, z]: At, [w, d]: readonly [number, number], colors: readonly string[]) {
  const n = Math.max(4, Math.round(w * d * 30));
  for (let i = 0; i < n; i++) {
    card(k, "flowers", k.vary(colors[i % colors.length], 0.15), [gx + k.random() * w, gy + k.random() * d, z + 0.11], 0.27, k.between(0, Math.PI), k.between(-0.5, 0.5), [0, 1, 0.2]);
  }
}
