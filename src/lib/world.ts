import type { SectionId } from "@/data/types";

/**
 * The city is laid out on a 36 x 36 grid (gx to the east, gy to the south),
 * matching the concept board. World coordinates centre that grid on the origin:
 * world x = gx - 18, world z = gy - 18, y is up.
 */
export const GRID = 36;
export const HALF = GRID / 2;
export const toWorld = (gx: number, gy: number): [number, number] => [gx - HALF, gy - HALF];

export type Vec2 = [number, number];
export type Vec3 = [number, number, number];

/** The two faces the camera sees: south (+z) and east (+x). */
export type FrontSide = "s" | "e";

export interface BlockSpec {
  id: string;
  gx: number;
  gy: number;
  w: number;
  d: number;
  h: number;
  z0?: number;
  color: string;
  windows?: boolean;
  /** How the front faces are glazed. Defaults to single framed windows. */
  facade?: "windows" | "curtain" | "ribbon" | "piers" | "balconies";
  /** Street-level doors. Windows that would sit behind one are left out. */
  doors?: Door[];
  /** A logo-and-name sign across the top floor of the two visible faces. */
  sign?: LogoSign;
}

export interface Door {
  side: FrontSide;
  /** Centre of the opening, measured along the face from its left end as you look at it. */
  at: number;
  w: number;
  h: number;
  /** A glazed lobby, a shopfront with an awning, a panelled door, or a roller shutter. */
  kind: "lobby" | "shop" | "door" | "shutter";
  /** Colour of the awning, door leaf or shutter. */
  color?: string;
}

/** A printed sign: the logo on the first line, the organisation's name on the next. */
export interface LogoSign {
  /** Logo image, served from /public. */
  logo: string;
  /** Panel colour behind the logo and the name. */
  background: string;
  /** Colour of the organisation name. */
  ink: string;
}

/** Centre of a block in world space. */
export function blockCenter(b: Pick<BlockSpec, "gx" | "gy" | "w" | "d" | "h" | "z0">): Vec3 {
  const [x, z] = toWorld(b.gx + b.w / 2, b.gy + b.d / 2);
  return [x, (b.z0 ?? 0) + b.h / 2, z];
}

/* ---------- Buildings ---------- */

export const officeTowers: (BlockSpec & { label: string })[] = [
  {
    id: "kamelpay", label: "KamelPay", gx: 1.5, gy: 1.5, w: 4, d: 4, h: 15, color: "#3f6fa6", windows: true, facade: "curtain",
    doors: [{ side: "s", at: 2, w: 3.3, h: 1.5, kind: "lobby" }, { side: "e", at: 2, w: 3.3, h: 1.5, kind: "lobby" }],
    sign: { logo: "/images/logos/kamelpay.png", background: "#ffffff", ink: "#010e60" },
  },
  {
    id: "bcdapps", label: "BCDApps", gx: 8, gy: 1.5, w: 3.5, d: 3.5, h: 11, color: "#6b7a99", windows: true, facade: "ribbon",
    doors: [{ side: "s", at: 1.75, w: 2.6, h: 1.5, kind: "lobby" }],
    sign: { logo: "/images/logos/bcdapps.png", background: "#ffffff", ink: "#292927" },
  },
  {
    id: "abtach", label: "Abtach", gx: 1.5, gy: 8, w: 3.5, d: 3.5, h: 8, color: "#9a8b78", windows: true, facade: "piers",
    doors: [{ side: "s", at: 1.75, w: 1.1, h: 1.45, kind: "door", color: "#5a3a26" }],
    sign: { logo: "/images/logos/abtach.png", background: "#ffffff", ink: "#111111" },
  },
  {
    id: "sky-electric-office", label: "Sky Electric", gx: 8, gy: 8, w: 3.5, d: 3.5, h: 6, color: "#d6c7a8", windows: true,
    doors: [{ side: "s", at: 1.75, w: 2.4, h: 1.5, kind: "lobby" }, { side: "e", at: 1.75, w: 1.3, h: 1.4, kind: "shutter", color: "#5d7f9c" }],
    sign: { logo: "/images/logos/sky-electric.jpg", background: "#0574bc", ink: "#ffffff" },
  },
  {
    id: "freelance", label: "Freelance", gx: 12.8, gy: 4, w: 2.4, d: 2.4, h: 4, color: "#e07a5f", windows: true,
    doors: [{ side: "s", at: 1.2, w: 1.9, h: 1.35, kind: "shop", color: "#2a9d8f" }],
  },
];

/** One building per project, keyed by project id. */
export const projectBuildings: Record<string, BlockSpec> = {
  "hey-planner": {
    id: "hey-planner", gx: 19.5, gy: 1, w: 4.2, d: 3, h: 6, color: "#2a9d8f", windows: true,
    doors: [{ side: "s", at: 2.1, w: 1.8, h: 1.45, kind: "lobby" }],
  },
  "sky-electric": {
    id: "sky-electric", gx: 25.5, gy: 1, w: 4.2, d: 3, h: 5, color: "#ece5d8", windows: true,
    doors: [{ side: "s", at: 2.1, w: 1.8, h: 1.45, kind: "lobby" }, { side: "e", at: 1.5, w: 1.2, h: 1.4, kind: "shutter", color: "#7f93a3" }],
  },
  gigoshift: {
    id: "gigoshift", gx: 31, gy: 1, w: 4, d: 3, h: 7.5, color: "#e9c46a", windows: true,
    doors: [{ side: "s", at: 2, w: 1.1, h: 1.4, kind: "door", color: "#2f4a6b" }, { side: "e", at: 1.5, w: 1.6, h: 1.4, kind: "shutter", color: "#c98d2f" }],
  },
  "hello-aya": {
    id: "hello-aya", gx: 19.5, gy: 5.5, w: 4.2, d: 3.2, h: 9, color: "#d9774b", windows: true, facade: "balconies",
    doors: [{ side: "s", at: 0.95, w: 0.95, h: 1.3, kind: "door", color: "#5a2a17" }, { side: "s", at: 2.75, w: 2.1, h: 1.3, kind: "shop", color: "#1f6f78" }],
  },
  minglee: {
    id: "minglee", gx: 25.5, gy: 5.5, w: 4.2, d: 3.2, h: 3, color: "#e76f9a",
    doors: [{ side: "s", at: 2.1, w: 3.4, h: 1.55, kind: "shop", color: "#f5efe6" }, { side: "e", at: 1.6, w: 2.4, h: 1.55, kind: "shop", color: "#f5efe6" }],
  },
  "bandit-booking": {
    id: "bandit-booking", gx: 31, gy: 5.5, w: 4, d: 3.2, h: 4.5, color: "#8e6cc4", windows: true,
    doors: [{ side: "s", at: 2, w: 1.3, h: 1.45, kind: "door", color: "#2a1645" }],
  },
  "stunt-listing": { id: "stunt-listing", gx: 19.5, gy: 10, w: 4.2, d: 3.4, h: 3.2, color: "#8d99ae" },
  runofshow: { id: "runofshow", gx: 25.5, gy: 10, w: 4.6, d: 3.4, h: 4, color: "#2b3a67" },
  "runofshow-app": { id: "runofshow-app", gx: 31.5, gy: 10.6, w: 2.4, d: 1.4, h: 6, color: "#3fae6a" },
};

export const campusHall: BlockSpec = {
  id: "campus-hall", gx: 19.5, gy: 18, w: 6.5, d: 5, h: 4, color: "#efe3cc", windows: true, facade: "piers",
  doors: [{ side: "s", at: 3.2, w: 1.5, h: 2.1, kind: "door", color: "#6b3a22" }],
};
export const clockTower: BlockSpec = { id: "clock-tower", gx: 24.5, gy: 24, w: 1.6, d: 1.6, h: 7.5, color: "#efe3cc" };
export const postOffice: BlockSpec = {
  id: "post-office", gx: 25.5, gy: 31, w: 6, d: 3.6, h: 3.2, color: "#c0473a", windows: true,
  doors: [{ side: "s", at: 3, w: 1.1, h: 1.45, kind: "door", color: "#23452f" }],
};

/** Bazaar stalls, in the order of `skillGroups`. */
export const stalls = [18, 23].flatMap((gy) => [1.5, 6.5, 11.5].map((gx) => ({ gx, gy, w: 3, d: 2.6 })));
/** Workshop units, in the order of `services`. Their doors face east. */
export const workshops = [16.8, 19.6, 22.4, 25.2].map((gy) => ({ gx: 29.5, gy, w: 3.5, d: 2.3, h: 2.4 }));
export const chaiStall = { gx: 9, gy: 31, w: 2.2, d: 1.6 };

/** A window on a front face, measured like a door: from the face's left end, and up from the ground. */
export interface WindowSpot {
  side: FrontSide;
  u: number;
  v: number;
  w: number;
  h: number;
  lit: boolean;
}

const WINDOW: Vec2 = [0.6, 0.7];

const SIGN_MIN_HEIGHT = 1.3; // shortest sign a top floor may get
const SIGN_ROOF_GAP = 0.15; // wall left between the sign and the roof line
const SIGN_ROW_GAP = 0.2; // wall left between the last window row and the sign

/** Base heights of a block's window rows. A top-floor sign takes the place of the highest rows. */
export function windowRows(b: BlockSpec): number[] {
  const z0 = b.z0 ?? 0;
  const top = z0 + b.h;
  const limit = b.sign ? top - SIGN_ROOF_GAP - SIGN_MIN_HEIGHT - SIGN_ROW_GAP : top - 0.3;
  const rows: number[] = [];
  for (let y = z0 + 0.8; y + 0.7 <= limit; y += 1.3) rows.push(y);
  return rows;
}

/** Bottom and top of a block's top-floor sign: everything above its last window row. */
export function signBand(b: BlockSpec): [number, number] {
  const z0 = b.z0 ?? 0;
  const rows = windowRows(b);
  const bottom = rows.length ? rows[rows.length - 1] + 0.7 + SIGN_ROW_GAP : z0 + 0.8;
  return [bottom, z0 + b.h - SIGN_ROOF_GAP];
}

/** Splits a face into equal bays, one window in the middle of each. */
export function bays(width: number): { count: number; pitch: number } {
  const count = Math.max(1, Math.round((width - 0.5) / 1.05));
  return { count, pitch: width / count };
}

/** Windows on the two faces the camera can see, leaving out any that a door would cover. */
export function windowsFor(b: BlockSpec): WindowSpot[] {
  if (!b.windows) return [];
  const [w, h] = WINDOW;
  const out: WindowSpot[] = [];
  for (const side of ["s", "e"] as const) {
    const { count, pitch } = bays(side === "s" ? b.w : b.d);
    const doors = (b.doors ?? []).filter((d) => d.side === side);
    for (const [row, v] of windowRows(b).entries()) {
      for (let i = 0; i < count; i++) {
        const middle = (i + 0.5) * pitch;
        if (doors.some((d) => Math.abs(d.at - middle) < (d.w + w) / 2 + 0.05 && v < d.h + 0.1)) continue;
        const lit = side === "s" ? (i * 7 + row * 3) % 5 !== 0 : (i * 5 + row * 2) % 4 !== 0;
        out.push({ side, u: middle - w / 2, v, w, h, lit });
      }
    }
  }
  return out;
}

/* ---------- Roads and rickshaw stops ---------- */

/** Road centre lines: two east–west roads and one north–south road. */
export const ROAD_TOP_Z = -3; // gy 15
export const ROAD_BOTTOM_Z = 11; // gy 29
export const ROAD_VERTICAL_X = -1; // gx 17

export type StopId = SectionId | "start";

export interface Stop {
  /** Where the rickshaw parks. */
  position: Vec2;
  /** Where the camera looks once the rickshaw has arrived. */
  focus: Vec3;
  /** Camera distance from the focus point. */
  distance: number;
  /** Camera azimuth for this stop (radians). Defaults to the city view from the south-east. */
  azimuth?: number;
  /** Camera polar angle for this stop (radians from straight down). */
  polar?: number;
}

export const stops: Record<StopId, Stop> = {
  start: { position: [ROAD_VERTICAL_X, -18], focus: [0, 2, 0], distance: 70 },
  // Sea View looks west along the shoreline: beach in front, open sea on the left and ahead.
  about: { position: [-8, ROAD_BOTTOM_Z], focus: [-10, 0.5, 17.5], distance: 34, azimuth: 1.5, polar: 1.12 },
  work: { position: [9.8, ROAD_TOP_Z], focus: [9.5, 2.5, -10], distance: 38 },
  experience: { position: [ROAD_VERTICAL_X, -10], focus: [-10, 5, -10], distance: 46 },
  skills: { position: [-9, ROAD_TOP_Z], focus: [-10, 0.5, 4], distance: 30 },
  // Parks south of the hall so the building does not hide the rickshaw.
  education: { position: [ROAD_VERTICAL_X, 7], focus: [4, 2, 4.5], distance: 32 },
  services: { position: [14, ROAD_BOTTOM_Z], focus: [13.5, 1, 4], distance: 30 },
  // Parks west of the post office so the building does not hide the rickshaw.
  contact: { position: [4, ROAD_BOTTOM_Z], focus: [8.5, 1, 13.5], distance: 30 },
};

type Road = { axis: "x" | "z"; fixed: number };
const roads: Road[] = [
  { axis: "x", fixed: ROAD_TOP_Z },
  { axis: "x", fixed: ROAD_BOTTOM_Z },
  { axis: "z", fixed: ROAD_VERTICAL_X },
];

const onRoad = (p: Vec2, r: Road) => Math.abs((r.axis === "x" ? p[1] : p[0]) - r.fixed) < 0.01;
const along = (p: Vec2, r: Road) => (r.axis === "x" ? p[0] : p[1]);
const dist = (a: Vec2, b: Vec2) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Shortest path along the roads between two points that lie on roads. */
export function routeBetween(from: Vec2, to: Vec2): Vec2[] {
  const nodes: Vec2[] = [from, to, [ROAD_VERTICAL_X, ROAD_TOP_Z], [ROAD_VERTICAL_X, ROAD_BOTTOM_Z]];
  const edges = nodes.map(() => [] as { to: number; w: number }[]);
  for (const r of roads) {
    const onThis = nodes.map((p, i) => ({ p, i })).filter(({ p }) => onRoad(p, r));
    onThis.sort((a, b) => along(a.p, r) - along(b.p, r));
    for (let k = 0; k + 1 < onThis.length; k++) {
      const a = onThis[k], b = onThis[k + 1];
      const w = dist(a.p, b.p);
      edges[a.i].push({ to: b.i, w });
      edges[b.i].push({ to: a.i, w });
    }
  }
  // Dijkstra over at most four nodes.
  const best = nodes.map(() => Infinity);
  const prev = nodes.map(() => -1);
  const done = nodes.map(() => false);
  best[0] = 0;
  for (let n = 0; n < nodes.length; n++) {
    let u = -1;
    for (let i = 0; i < nodes.length; i++) if (!done[i] && (u === -1 || best[i] < best[u])) u = i;
    if (u === -1 || best[u] === Infinity) break;
    done[u] = true;
    for (const e of edges[u]) {
      if (best[u] + e.w < best[e.to]) {
        best[e.to] = best[u] + e.w;
        prev[e.to] = u;
      }
    }
  }
  if (best[1] === Infinity) return [from, to];
  const path: Vec2[] = [];
  for (let i = 1; i !== -1; i = prev[i]) path.unshift(nodes[i]);
  return path.filter((p, i) => i === 0 || dist(p, path[i - 1]) > 0.001);
}

export interface Polyline {
  points: Vec2[];
  lengths: number[];
  total: number;
}

export function makePolyline(points: Vec2[]): Polyline {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + dist(points[i - 1], points[i]));
  return { points, lengths, total: lengths[lengths.length - 1] };
}

/** Point and heading (radians around y, 0 = facing +z) at a distance along the polyline. */
export function samplePolyline(line: Polyline, s: number): { point: Vec2; heading: number } {
  const { points, lengths, total } = line;
  if (points.length < 2) return { point: points[0] ?? [0, 0], heading: 0 };
  const d = Math.max(0, Math.min(total, s));
  let i = 1;
  while (i < lengths.length - 1 && lengths[i] < d) i++;
  const a = points[i - 1], b = points[i];
  const seg = lengths[i] - lengths[i - 1] || 1;
  const t = (d - lengths[i - 1]) / seg;
  return {
    point: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
    heading: Math.atan2(b[0] - a[0], b[1] - a[1]),
  };
}
