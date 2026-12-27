import type { Vec2 } from "@/lib/world";
import { arc, shade, type At, type Kit } from "../kit";
import { printRect } from "../prints";
import { tyre } from "./props";

/* Parked vehicles. Each stands on `at`, the point under its middle, and faces east before turning. */

/** A small hatchback, about 2.5 long. */
export function car(k: Kit, at: At, turn: number, color: string) {
  k.place(at, turn, () => {
    const W = 1.1;
    const half = W / 2;
    k.cutout("paint", color, [0, -half, 0], [[-1.17, 0.17], [1.16, 0.17], [1.23, 0.28], [1.21, 0.48], [1.1, 0.57], [0.6, 0.65], [-1.17, 0.67], [-1.23, 0.5]], W, { bevel: 0.045 });
    k.cutout("paint", color, [0, -half + 0.08, 0], [[0.64, 0.62], [0.2, 0.99], [-0.05, 1.04], [-0.86, 1.03], [-1.13, 0.64]], W - 0.16, { bevel: 0.04 });
    // Side windows, doors and wheel arches, on both flanks.
    for (const s of [-1, 1]) {
      const glassY = s > 0 ? half - 0.076 : -half + 0.066;
      const skinY = s > 0 ? half + 0.001 : -half - 0.009;
      k.cutout("gloss", "#1c2530", [0, glassY, 0], [[0.47, 0.67], [0.15, 0.94], [-0.18, 0.96], [-0.18, 0.67]], 0.01);
      k.cutout("gloss", "#1c2530", [0, glassY, 0], [[-0.25, 0.67], [-0.25, 0.96], [-0.8, 0.95], [-0.99, 0.69]], 0.01);
      for (const x of [-0.215, 0.5]) k.box("matte", shade(color, 0.35), [x, skinY, 0.24], [0.012, 0.008, 0.4], 0);
      k.box("metal", "#c9ced3", [-0.14, skinY - (s < 0 ? 0.008 : 0), 0.53], [0.11, 0.016, 0.025], 0);
      k.box("matte", "#23262b", [-0.72, skinY, 0.17], [1.44, 0.01, 0.05], 0);
      for (const x of [-0.75, 0.77]) {
        k.cutout("matte", "#14161a", [x, skinY, 0.17], Array.from({ length: 11 }, (_, i): Vec2 => [Math.cos((i / 10) * Math.PI) * 0.255, Math.sin((i / 10) * Math.PI) * 0.27]), 0.01);
        const outer = s > 0 ? half - 0.115 : -half - 0.035;
        tyre(k, [x, outer, 0.2], [Math.PI / 2, 0, 0], 0.2);
        k.rod("metal", "#c4c9ce", [x, s > 0 ? half + 0.012 : -half - 0.032, 0.2], "y", 0.115, 0.02, { sides: 12 });
      }
      k.box("matte", shade(color, 0.7), [0.44, s > 0 ? half - 0.03 : -half - 0.09, 0.66], [0.09, 0.12, 0.08], 0.015);
    }
    // Windscreen and rear window.
    const g = half - 0.14;
    k.quad("gloss", "#1c2530", [[0.255, -g, 0.965], [0.255, g, 0.965], [0.625, g + 0.02, 0.655], [0.625, -g - 0.02, 0.655]].map(([x, y, z]): At => [x + 0.012, y, z + 0.012]) as [At, At, At, At]);
    k.quad("gloss", "#1c2530", [[-0.92, g, 0.98], [-0.92, -g, 0.98], [-1.115, -g - 0.02, 0.69], [-1.115, g + 0.02, 0.69]].map(([x, y, z]): At => [x - 0.014, y, z + 0.008]) as [At, At, At, At]);
    // Lamps, bumpers and plates.
    for (const s of [-1, 1]) {
      k.box("gloss", "#f4f1e6", [1.18, s * 0.38 - 0.1, 0.39], [0.05, 0.2, 0.11]);
      k.box("gloss", "#b3202a", [-1.235, s * 0.42 - 0.07, 0.4], [0.04, 0.14, 0.17]);
    }
    k.box("matte", "#2a2d33", [1.17, -half + 0.03, 0.18], [0.1, W - 0.06, 0.11]);
    k.box("matte", "#2a2d33", [-1.27, -half + 0.03, 0.18], [0.1, W - 0.06, 0.11]);
    k.box("matte", "#17191d", [1.205, -0.24, 0.38], [0.025, 0.48, 0.09], 0);
    k.quad("print", "#ffffff", [[1.274, 0.17, 0.28], [1.274, -0.17, 0.28], [1.274, -0.17, 0.19], [1.274, 0.17, 0.19]], printRect("plate"));
    k.quad("print", "#ffffff", [[-1.274, -0.17, 0.28], [-1.274, 0.17, 0.28], [-1.274, 0.17, 0.19], [-1.274, -0.17, 0.19]], printRect("plate"));
  });
}

/** The post office's delivery van, about 2.7 long, with a boxy body and a flat nose. */
export function mailVan(k: Kit, at: At, turn: number) {
  const color = "#b3202a";
  k.place(at, turn, () => {
    const W = 1.14;
    const half = W / 2;
    k.cutout("paint", color, [0, -half, 0], [[-1.32, 0.2], [1.24, 0.2], [1.33, 0.34], [1.3, 0.72], [1.06, 1.24], [0.94, 1.31], [-1.26, 1.33], [-1.33, 1.26]], W, { bevel: 0.05 });
    k.box("paint", "#f1ece0", [-1.24, -half + 0.05, 1.32], [2.14, W - 0.1, 0.04], 0.015);
    for (const s of [-1, 1]) {
      const skin = s > 0 ? half + 0.001 : -half - 0.011;
      k.cutout("gloss", "#1c2530", [0, skin, 0], [[1.1, 0.78], [0.93, 1.17], [0.56, 1.18], [0.56, 0.78]], 0.01);
      for (const x of [0.48, 0.52]) k.box("matte", "#5e1118", [x, skin, 0.28], [0.012, 0.009, 0.96], 0);
      k.box("metal", "#c9ced3", [0.58, skin, 0.64], [0.1, 0.02, 0.03], 0);
      const y = s > 0 ? half + 0.014 : -half - 0.014;
      const [a, b] = s > 0 ? [-1.16, 0.3] : [0.3, -1.16];
      k.quad("print", "#ffffff", [[a, y, 1.06], [b, y, 1.06], [b, y, 0.68], [a, y, 0.68]], printRect("mail"));
      for (const x of [-0.82, 0.8]) {
        k.cutout("matte", "#14161a", [x, skin, 0.2], Array.from({ length: 11 }, (_, i): Vec2 => [Math.cos((i / 10) * Math.PI) * 0.27, Math.sin((i / 10) * Math.PI) * 0.28]), 0.012);
        tyre(k, [x, s > 0 ? half - 0.11 : -half - 0.04, 0.21], [Math.PI / 2, 0, 0], 0.21);
        k.rod("metal", "#c4c9ce", [x, s > 0 ? half + 0.016 : -half - 0.036, 0.21], "y", 0.12, 0.02, { sides: 12 });
      }
      k.box("matte", "#23262b", [1.0, s > 0 ? half - 0.02 : -half - 0.1, 0.82], [0.06, 0.12, 0.15], 0.015);
      k.cutout("gloss", "#f4f1e6", [1.325, s * 0.4, 0.5], arc(0, 0, 0.1, 0, Math.PI * 2, 14).slice(1), 0.02, { turn: Math.PI / 2 });
      k.box("gloss", "#f08a24", [-1.345, s * 0.46 - 0.05, 0.62], [0.03, 0.1, 0.2]);
    }
    const g = half - 0.1;
    k.quad("gloss", "#1c2530", [[1.095, -g, 1.2], [1.095, g, 1.2], [1.3, g, 0.78], [1.3, -g, 0.78]]);
    k.box("matte", "#2a2d33", [1.3, -half + 0.02, 0.2], [0.08, W - 0.04, 0.13]);
    k.box("matte", "#2a2d33", [-1.38, -half + 0.02, 0.2], [0.08, W - 0.04, 0.13]);
    k.quad("print", "#ffffff", [[1.384, 0.19, 0.32], [1.384, -0.19, 0.32], [1.384, -0.19, 0.21], [1.384, 0.19, 0.21]], printRect("plate"));
  });
}

/** A 70cc motorbike on its side stand. */
export function motorbike(k: Kit, at: At, turn: number, color = "#b3202a") {
  k.place(at, [0.1, turn, 0], () => {
    const chrome = "#cfd4d8";
    const black = "#1d1f24";
    for (const x of [-0.4, 0.4]) {
      k.place([x, -0.03, 0.21], [Math.PI / 2, 0, 0], () => k.lathe("matte", black, [0, 0, 0], [[0.165, 0.005], [0.2, 0], [0.215, 0.03], [0.2, 0.06], [0.165, 0.055], [0.165, 0.005]], 18));
      k.rod("metal", chrome, [x, -0.045, 0.21], "y", 0.035, 0.09, { sides: 8 });
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        k.tube("metal", chrome, [[x - Math.cos(a) * 0.17, 0, 0.21 - Math.sin(a) * 0.17], [x + Math.cos(a) * 0.17, 0, 0.21 + Math.sin(a) * 0.17]], 0.005, 3);
      }
    }
    k.tube("paint", black, [[-0.4, 0, 0.21], [-0.12, 0, 0.2], [0.12, 0, 0.22], [0.27, 0, 0.56], [-0.42, 0, 0.5]], 0.022, 5);
    k.tube("metal", chrome, [[0.4, 0, 0.21], [0.3, 0, 0.5], [0.25, 0, 0.67]], 0.022, 6);
    k.tube("metal", chrome, [[0.2, -0.24, 0.72], [0.25, -0.12, 0.68], [0.25, 0.12, 0.68], [0.2, 0.24, 0.72]], 0.014, 5);
    k.ball("paint", color, [0.1, 0, 0.55], [0.2, 0.095, 0.095], 10);
    k.box("matte", black, [-0.47, -0.09, 0.53], [0.4, 0.18, 0.07], 0.03);
    k.box("metal", "#8b9096", [-0.08, -0.08, 0.2], [0.2, 0.16, 0.2]);
    k.rod("metal", chrome, [-0.6, 0.12, 0.2], "x", 0.03, 0.55, { sides: 8 });
    k.ball("paint", color, [0.33, 0, 0.58], [0.07, 0.08, 0.08], 8);
    k.ball("gloss", "#f4f1e6", [0.385, 0, 0.58], [0.025, 0.06, 0.06], 8);
    k.box("gloss", "#b3202a", [-0.56, -0.04, 0.46], [0.04, 0.08, 0.05], 0.01);
    for (const x of [-0.4, 0.4]) {
      k.sheet("paint", color, (u, v) => {
        const a = 2.5 - u * 1.9 + (x < 0 ? 0.3 : 0);
        return [x + Math.cos(a) * 0.245, -0.05 + v * 0.1, 0.21 + Math.sin(a) * 0.245];
      }, 6, 1);
    }
    k.tube("metal", chrome, [[-0.02, -0.08, 0.2], [-0.06, -0.2, 0.0]], 0.012, 4);
  });
}
