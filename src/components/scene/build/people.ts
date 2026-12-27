import type { At, Kit } from "../kit";

/* People, about 1.15 tall. They stand on `at` and look south before turning. */

const skins = ["#a86f4a", "#8d5a3a", "#c08a62", "#7a4c30"];
const hairs = ["#17130f", "#231a14", "#3a2a1e"];

export interface Person {
  /** Kameez or shirt, and shalwar or trousers. */
  top: string;
  legs?: string;
  /** Scarf over the head and shoulders. */
  dupatta?: string;
  cap?: string;
  /** What the arms do. */
  pose?: "stand" | "reach" | "sit" | "carry" | "wave";
  /** Shirt instead of a knee-long kameez. */
  short?: boolean;
  bag?: string;
  scale?: number;
}

/** A rounded, slightly flattened column: rings of [height, half width, half depth], from top to bottom. */
function column(k: Kit, color: string, rings: readonly (readonly [number, number, number])[], y = 0) {
  k.sheet(
    "fabric",
    color,
    (u, v) => {
      const s = v * (rings.length - 1);
      const i = Math.min(rings.length - 2, Math.floor(s));
      const t = s - i;
      const [z, rx, ry] = [0, 1, 2].map((j) => rings[i][j] * (1 - t) + rings[i + 1][j] * t);
      return [Math.cos(-u * Math.PI * 2) * rx, y + Math.sin(-u * Math.PI * 2) * ry, z];
    },
    10,
    rings.length - 1,
    { closed: true },
  );
}

export function person(k: Kit, at: At, turn: number, { top, legs = "#e9e2d2", dupatta, cap, pose = "stand", short = false, bag, scale = 1 }: Person) {
  const skin = skins[Math.floor(k.random() * skins.length)];
  const hair = hairs[Math.floor(k.random() * hairs.length)];
  k.place(at, turn, () => {
    const sit = pose === "sit";
    // Seated people drop by the height of a stool.
    const hip = sit ? 0.36 : 0.5;
    const lift = hip - 0.5;
    for (const s of [-1, 1]) {
      const x = s * 0.062;
      const foot: At = sit ? [x * 1.3, 0.27, 0.03] : [x * (1 + k.random() * 0.4), k.between(-0.03, 0.05), 0.03];
      k.tube("fabric", legs, sit ? [[x, 0, hip + 0.02], [x * 1.3, 0.25, hip], [foot[0], foot[1], 0.05]] : [[x, 0, hip + 0.03], [x, 0.012, 0.28], [foot[0], foot[1], 0.05]], sit ? [0.08, 0.07, 0.05] : [0.085, 0.066, 0.048], 7);
      k.ball("matte", "#2a211b", [foot[0], foot[1] + 0.03, 0.03], [0.036, 0.07, 0.03], 6);
    }
    column(k, top, short || sit
      ? [[0.965 + lift, 0.03, 0.03], [0.95 + lift, 0.07, 0.055], [0.89 + lift, 0.155, 0.085], [0.8 + lift, 0.145, 0.095], [0.66 + lift, 0.115, 0.085], [0.52 + lift, 0.13, 0.1], [0.46 + lift, 0.125, 0.095]]
      : [[0.965, 0.03, 0.03], [0.95, 0.07, 0.055], [0.89, 0.155, 0.085], [0.8, 0.145, 0.095], [0.66, 0.115, 0.085], [0.5, 0.14, 0.105], [0.3, 0.165, 0.12]]);
    if (sit) k.box("fabric", top, [-0.13, 0.02, hip + 0.02], [0.26, 0.2, 0.07], 0.03);

    // Arms: shoulder, elbow, hand.
    const arms: Record<NonNullable<Person["pose"]>, [At, At][]> = {
      stand: [[[-0.2, 0, 0.68], [-0.185, 0.05, 0.5]], [[0.2, 0, 0.68], [0.185, 0.05, 0.5]]],
      reach: [[[-0.18, 0.05, 0.68], [-0.11, 0.24, 0.72]], [[0.2, 0.03, 0.67], [0.15, 0.2, 0.62]]],
      sit: [[[-0.18, 0.03, 0.68], [-0.08, 0.2, 0.62]], [[0.18, 0.03, 0.68], [0.07, 0.2, 0.72]]],
      carry: [[[-0.18, 0.02, 0.67], [-0.07, 0.18, 0.62]], [[0.18, 0.02, 0.67], [0.07, 0.18, 0.62]]],
      wave: [[[-0.2, 0, 0.68], [-0.185, 0.05, 0.5]], [[0.24, 0.02, 0.98], [0.2, 0.04, 1.2]]],
    };
    arms[pose].forEach(([elbow, hand], i) => {
      const s = i ? 1 : -1;
      const up = ([x, y, z]: At): At => [x, y, z + lift];
      k.tube("fabric", top, [up([s * 0.135, 0, 0.885]), up(elbow)], [0.052, 0.042], 7);
      k.tube(short ? "matte" : "fabric", short ? skin : top, [up(elbow), up(hand)], [0.04, 0.032], 6);
      k.ball("matte", skin, up(hand), 0.036, 6);
    });
    if (pose === "carry") k.box("matte", "#c39a63", [-0.13, 0.16, 0.6], [0.26, 0.2, 0.18]);

    const head = 1.055 + lift;
    k.cyl("matte", skin, [0, 0, 0.94 + lift], 0.038, 0.06, { sides: 7 });
    k.ball("matte", skin, [0, 0.008, head], [0.078, 0.088, 0.1], 10);
    if (dupatta) {
      k.ball("fabric", dupatta, [0, -0.014, head + 0.012], [0.094, 0.094, 0.108], 10);
      column(k, dupatta, [[head - 0.02, 0.085, 0.07], [0.92 + lift, 0.13, 0.092], [0.8 + lift, 0.168, 0.108], [0.62 + lift, 0.15, 0.106]], -0.012);
    } else {
      k.ball("matte", hair, [0, -0.02, head + 0.024], [0.084, 0.088, 0.09], 9);
      if (cap) k.lathe("fabric", cap, [0, -0.01, head + 0.05], [[0.088, 0], [0.086, 0.055], [0.05, 0.075], [0, 0.078]], 10);
    }
    if (bag) {
      k.box("fabric", bag, [-0.11, -0.2, 0.62 + lift], [0.22, 0.11, 0.28], 0.03);
      for (const x of [-0.08, 0.08]) k.tube("fabric", bag, [[x, -0.1, 0.9 + lift], [x, 0.02, 0.92 + lift], [x, 0.092, 0.82 + lift]], 0.014, 4);
    }
  }, scale);
}

const cloth = ["#c9455a", "#2f7f86", "#e3b34f", "#5b7db1", "#d98a5a", "#6d9a6c", "#8e6cc4", "#d9d2c2", "#46505e", "#b7a07a"];

/** A passer-by dressed at random. */
export function passerBy(k: Kit, at: At, turn: number, extra: Partial<Person> = {}) {
  const pick = (list: string[]) => list[Math.floor(k.random() * list.length)];
  const top = pick(cloth);
  const woman = k.random() < 0.42;
  person(k, at, turn, {
    top,
    legs: k.random() < 0.5 ? top : pick(["#ece5d6", "#3a3f4a", "#d9d2c2"]),
    dupatta: woman ? pick(cloth) : undefined,
    cap: !woman && k.random() < 0.3 ? "#f1ece0" : undefined,
    scale: k.between(0.94, 1.05),
    ...extra,
  });
}
