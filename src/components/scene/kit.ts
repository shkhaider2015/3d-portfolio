import { BufferAttribute, BufferGeometry, Color, Euler, ExtrudeGeometry, Matrix4, Path, Quaternion, Shape, Vector3 } from "three";
import { rng } from "@/lib/random";
import { HALF, type Vec2, type Vec3 } from "@/lib/world";
import { surfaceSpecs, tileSize, type Surface } from "./specs";

/*
 * Static scenery is made with a Kit: hundreds of small boxes, tubes and sheets go in, and
 * one merged mesh per surface comes out. Detail is therefore cheap to draw. It cannot be
 * clicked or moved on its own; see <Hit> for clicks.
 */

/** A point in grid units: east, south, and height above the ground. */
export type At = readonly [gx: number, gy: number, z: number];
/** A box size in grid units: east–west, north–south, height. */
export type Size = readonly [w: number, d: number, h: number];
type Rgb = readonly [number, number, number];
/** A hex colour, or a varied one from `Kit.vary`. */
export type Paint = string | Rgb;
/** A rectangle of a texture atlas: left, top, right, bottom in texture coordinates. */
export type UvRect = readonly [u0: number, v0: number, u1: number, v1: number];

export interface Part {
  surface: Surface;
  geometry: BufferGeometry;
}

/** The same as bare arrays, which one thread can hand to another. */
export interface PlainPart {
  surface: Surface;
  position: Float32Array<ArrayBuffer>;
  normal: Float32Array<ArrayBuffer>;
  uv: Float32Array<ArrayBuffer>;
  color: Float32Array<ArrayBuffer>;
  index: Uint16Array<ArrayBuffer> | Uint32Array<ArrayBuffer>;
}

/** Where something meets the ground: its outline in world x and z, and how tall it is. */
export interface Contact {
  outline: Vec2[];
  height: number;
}

/** Lamplight falling on the ground and on whatever stands in it. */
export interface Pool {
  center: Vec2;
  radius: number;
  color: string;
}

/** The glow seen around a bulb at night. */
export interface Halo {
  position: Vec3;
  size: number;
  color: string;
}

interface Bucket {
  position: number[];
  normal: number[];
  uv: number[];
  color: number[];
  index: number[];
}

const colors = new Map<string, Rgb>();
function linear(paint: Paint): Rgb {
  if (typeof paint !== "string") return paint;
  let c = colors.get(paint);
  if (!c) {
    const { r, g, b } = new Color(paint);
    c = [r, g, b];
    colors.set(paint, c);
  }
  return c;
}

/** A colour darkened (f < 1) or lightened (f > 1), as a hex string. */
export function shade(color: string, f: number): string {
  return `#${new Color(color).multiplyScalar(f).getHexString()}`;
}

/*
 * Box topology. A box has 24 vertices: each of its 8 corners (numbered by sign bits x, y, z)
 * once per axis its face looks along. The bevel only adds triangles between them, and since
 * the normals differ on either side, light rolls over the edge.
 */
const FACES: number[] = [];
const BEVELS: number[] = [];
{
  const id = (axis: number, corner: number) => axis * 8 + corner;
  const place = (v: number) => new Vector3(...[0, 1, 2].map((i) => ((v >> i) & 1 ? 1 : -1) * (i === v >> 3 ? 1 : 0.9)));
  const tri = (out: number[], a: number, b: number, c: number) => {
    const [p, q, r] = [a, b, c].map(place);
    const outward = q.clone().sub(p).cross(r.clone().sub(p)).dot(p.add(q).add(r)) > 0;
    out.push(a, ...(outward ? [b, c] : [c, b]));
  };
  const quad = (out: number[], a: number, b: number, c: number, d: number) => {
    tri(out, a, b, c);
    tri(out, a, c, d);
  };
  for (let axis = 0; axis < 3; axis++) {
    const i = 1 << (axis + 1) % 3;
    const j = 1 << (axis + 2) % 3;
    for (const side of [0, 1 << axis]) quad(FACES, id(axis, side), id(axis, side | i), id(axis, side | i | j), id(axis, side | j));
    const [ai, aj] = [(axis + 1) % 3, (axis + 2) % 3];
    for (const edge of [0, i, j, i | j]) quad(BEVELS, id(ai, edge), id(ai, edge | (1 << axis)), id(aj, edge | (1 << axis)), id(aj, edge));
  }
  for (let corner = 0; corner < 8; corner++) tri(BEVELS, id(0, corner), id(1, corner), id(2, corner));
}

const TAU = Math.PI * 2;
/** Three.js axes from grid ones: x east, y up, z south. */
const up = ([gx, gy, z]: At) => new Vector3(gx, z, gy);

export class Kit {
  private readonly buckets = new Map<Surface, Bucket>();
  private frame: Matrix4;
  private scale = 1;
  readonly contacts: Contact[] = [];
  readonly pools: Pool[] = [];
  readonly halos: Halo[] = [];
  readonly random: () => number;

  /** `origin` is where grid (0, 0) lands in the world. Moving models use [0, 0] and carry their own position. */
  constructor(seed = 1, origin: Vec2 = [-HALF, -HALF]) {
    this.random = rng(seed);
    this.frame = new Matrix4().makeTranslation(origin[0], 0, origin[1]);
  }

  /** A random number between two values. */
  between(a: number, b: number) {
    return a + (b - a) * this.random();
  }

  /** A colour made slightly lighter or darker at random, so repeated things don't look stamped. */
  vary(color: string, amount = 0.12): Rgb {
    const f = 1 + (this.random() - 0.5) * 2 * amount;
    const [r, g, b] = linear(color);
    return [r * f * (1 + (this.random() - 0.5) * amount * 0.5), g * f, b * f * (1 + (this.random() - 0.5) * amount * 0.5)];
  }

  /**
   * Draws in a local frame: its origin at `at`, turned around the vertical (or by Euler angles
   * x, y, z). A positive turn swings south towards east, as `rotation-y` does.
   */
  place(at: At, turn: number | Vec3, draw: () => void, scale = 1) {
    const saved = this.frame;
    const savedScale = this.scale;
    const [rx, ry, rz] = typeof turn === "number" ? [0, turn, 0] : turn;
    const rotation = new Quaternion().setFromEuler(new Euler(rx, ry, rz));
    this.frame = saved.clone().multiply(new Matrix4().compose(up(at), rotation, new Vector3(scale, scale, scale)));
    this.scale = savedScale * scale;
    draw();
    this.frame = saved;
    this.scale = savedScale;
  }

  private bucket(surface: Surface): Bucket {
    let b = this.buckets.get(surface);
    if (!b) {
      b = { position: [], normal: [], uv: [], color: [], index: [] };
      this.buckets.set(surface, b);
    }
    return b;
  }

  /** Adds a vertex given in local three.js axes; returns its number. */
  private vertex(b: Bucket, x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, c: Rgb): number {
    const e = this.frame.elements;
    const s = 1 / this.scale;
    b.position.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
    b.normal.push((e[0] * nx + e[4] * ny + e[8] * nz) * s, (e[1] * nx + e[5] * ny + e[9] * nz) * s, (e[2] * nx + e[6] * ny + e[10] * nz) * s);
    b.uv.push(u, v);
    b.color.push(c[0], c[1], c[2]);
    return b.position.length / 3 - 1;
  }

  /** A local point in world space. */
  world(at: At): Vec3 {
    const p = up(at).applyMatrix4(this.frame);
    return [p.x, p.y, p.z];
  }

  /** Notes that something of this height stands here, if it stands upright on the ground and is taller than a kerb. */
  private contact(z: number, height: number, outline: Vec2[]) {
    const foot = this.world([0, 0, z])[1];
    if (foot > 0.15 || foot + height * this.scale < 0.2 || this.frame.elements[5] < this.scale * 0.99) return;
    this.contacts.push({
      height: height * this.scale,
      outline: outline.map(([gx, gy]) => {
        const [x, , wz] = this.world([gx, gy, z]);
        return [x, wz];
      }),
    });
  }

  /** A box; `at` is its north-west corner at base height. Edges get a small bevel that catches the light. */
  box(surface: Surface, color: Paint, [gx, gy, z]: At, [w, d, h]: Size, bevel = Math.min(0.025, 0.18 * Math.min(w, d, h))) {
    const b = this.bucket(surface);
    const c = linear(color);
    const k = 1 / tileSize(surface);
    const half = [w / 2, h / 2, d / 2];
    const mid = [gx + half[0], z + half[1], gy + half[2]];
    const long = surfaceSpecs[surface].grain ? half.indexOf(Math.max(...half)) : -1;
    const first = b.position.length / 3;
    const p = [0, 0, 0];
    const n = [0, 0, 0];
    for (let v = 0; v < 24; v++) {
      const axis = v >> 3;
      for (let i = 0; i < 3; i++) {
        const sign = (v >> i) & 1 ? 1 : -1;
        p[i] = mid[i] + sign * (i === axis ? half[i] : half[i] - bevel);
        n[i] = i === axis ? sign : 0;
      }
      // Across and up the face; timber runs its grain along the longest side.
      let s = axis === 0 ? 2 : 0;
      let t = axis === 1 ? 2 : 1;
      if (t === long) [s, t] = [t, s];
      this.vertex(b, p[0], p[1], p[2], n[0], n[1], n[2], p[s] * k, p[t] * k, c);
    }
    for (const i of FACES) b.index.push(first + i);
    if (bevel > 0) for (const i of BEVELS) b.index.push(first + i);
    this.contact(z, h, [[gx, gy], [gx + w, gy], [gx + w, gy + d], [gx, gy + d]]);
  }

  /** A grid of vertices over (0..nu, 0..nv), joined into triangles. `flip` turns it inside out. */
  private mesh(b: Bucket, nu: number, nv: number, flip: boolean, vertex: (i: number, j: number) => number) {
    const ids: number[] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) ids.push(vertex(i, j));
    const row = nu + 1;
    const at = b.position;
    const same = (a: number, c: number) => at[a * 3] === at[c * 3] && at[a * 3 + 1] === at[c * 3 + 1] && at[a * 3 + 2] === at[c * 3 + 2];
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const [p, q, r, s] = [ids[j * row + i], ids[j * row + i + 1], ids[(j + 1) * row + i + 1], ids[(j + 1) * row + i]];
        // Where a row shrinks to a point, as at the poles of a ball, one of the two triangles is empty.
        if (!same(p, q)) b.index.push(...(flip ? [p, r, q] : [p, q, r]));
        if (!same(r, s)) b.index.push(...(flip ? [p, s, r] : [p, r, s]));
      }
    }
  }

  /**
   * A turned shape: a profile of [radius, height] points from bottom to top, spun around the
   * vertical through `at`. Bends sharper than about 40° stay crisp.
   */
  lathe(surface: Surface, color: Paint, at: At, profile: readonly Vec2[], sides = 12) {
    const b = this.bucket(surface);
    const c = linear(color);
    const k = 1 / tileSize(surface);
    const [cx, cz, base] = at;
    const segments = profile.slice(1).map(([r1, z1], i) => {
      const [r0, z0] = profile[i];
      const length = Math.hypot(r1 - r0, z1 - z0) || 1;
      return { r0, z0, r1, z1, length, nr: (z1 - z0) / length, nz: -(r1 - r0) / length };
    });
    let run = 0;
    segments.forEach((s, i) => {
      const soften = (other?: (typeof segments)[number]) => {
        if (!other || other.nr * s.nr + other.nz * s.nz < 0.76) return [s.nr, s.nz];
        const [nr, nz] = [other.nr + s.nr, other.nz + s.nz];
        const l = Math.hypot(nr, nz);
        return [nr / l, nz / l];
      };
      const ends = [
        { r: s.r0, z: s.z0, n: soften(segments[i - 1]), v: run },
        { r: s.r1, z: s.z1, n: soften(segments[i + 1]), v: run + s.length },
      ];
      run += s.length;
      const around = Math.max(s.r0, s.r1) * TAU * k;
      this.mesh(b, sides, 1, true, (a, j) => {
        const { r, z, n, v } = ends[j];
        const cos = Math.cos((a / sides) * TAU);
        const sin = Math.sin((a / sides) * TAU);
        return this.vertex(b, cx + cos * r, base + z, cz + sin * r, cos * n[0], n[1], sin * n[0], (a / sides) * around, v * k, c);
      });
    });
    const foot = Math.max(profile[0][0], profile[1][0]);
    this.contact(base, profile[profile.length - 1][1], Array.from({ length: 8 }, (_, i): Vec2 => [cx + Math.cos((i / 8) * TAU) * foot, cz + Math.sin((i / 8) * TAU) * foot]));
  }

  /** An upright cylinder, or a cone when `top` differs from `r`. `at` is the centre of its base. */
  cyl(surface: Surface, color: Paint, at: At, r: number, h: number, { top = r, sides = 12, open = false }: { top?: number; sides?: number; open?: boolean } = {}) {
    const side: Vec2[] = [[r, 0], [top, h]];
    this.lathe(surface, color, at, open ? side : [[0, 0], ...side, [0, h]], sides);
  }

  /** A cylinder lying on its side, starting at `at` and running east ("x") or south ("y"). */
  rod(surface: Surface, color: Paint, at: At, axis: "x" | "y", r: number, length: number, { sides = 10, top = r }: { sides?: number; top?: number } = {}) {
    this.place(at, axis === "x" ? [0, 0, -Math.PI / 2] : [Math.PI / 2, 0, 0], () => this.cyl(surface, color, [0, 0, 0], r, length, { sides, top }));
  }

  /** A ball, or an egg when given a radius per axis [east, south, up]. */
  ball(surface: Surface, color: Paint, [cx, cz, cy]: At, r: number | Vec3, detail = 8) {
    const b = this.bucket(surface);
    const c = linear(color);
    const k = 1 / tileSize(surface);
    const [rx, rz, ry] = typeof r === "number" ? [r, r, r] : r;
    const rows = Math.max(3, Math.round(detail * 0.6));
    this.mesh(b, detail, rows, false, (i, j) => {
      const a = (i / detail) * TAU;
      const p = (j / rows) * Math.PI;
      const [x, y, z] = [Math.cos(a) * Math.sin(p), Math.cos(p), Math.sin(a) * Math.sin(p)];
      const l = Math.hypot(x / rx, y / ry, z / rz);
      return this.vertex(b, cx + x * rx, cy + y * ry, cz + z * rz, x / rx / l, y / ry / l, z / rz / l, (i / detail) * TAU * rx * k, (j / rows) * Math.PI * ry * k, c);
    });
  }

  /** A pipe, branch, cable or limb along a path. `radius` may give one value per point. */
  tube(surface: Surface, color: Paint, path: readonly At[], radius: number | readonly number[], sides = 6) {
    const b = this.bucket(surface);
    const c = linear(color);
    const k = 1 / tileSize(surface);
    const points = path.map(up);
    const radii = typeof radius === "number" ? points.map(() => radius) : radius;
    const tangents = points.map((_, i) => points[Math.min(i + 1, points.length - 1)].clone().sub(points[Math.max(i - 1, 0)]).normalize());
    // Carry one sideways vector along the path so the tube never twists.
    let side = new Vector3(Math.abs(tangents[0].y) > 0.9 ? 1 : 0, Math.abs(tangents[0].y) > 0.9 ? 0 : 1, 0);
    const frames = tangents.map((t) => {
      side = side.clone().addScaledVector(t, -side.dot(t)).normalize();
      return { side, other: t.clone().cross(side) };
    });
    let run = 0;
    const runs = points.map((p, i) => (run += i ? p.distanceTo(points[i - 1]) : 0));
    const n = new Vector3();
    this.mesh(b, sides, points.length - 1, false, (i, j) => {
      const a = (i / sides) * TAU;
      n.copy(frames[j].side).multiplyScalar(Math.cos(a)).addScaledVector(frames[j].other, Math.sin(a));
      const p = points[j];
      return this.vertex(b, p.x + n.x * radii[j], p.y + n.y * radii[j], p.z + n.z * radii[j], n.x, n.y, n.z, (i / sides) * TAU * radii[j] * k, runs[j] * k, c);
    });
  }

  /**
   * A curved sheet: awnings, sails, hulls, cloth. Seen from its front, `u` runs left to right
   * and `v` top to bottom, both 0..1. `color` may vary over the sheet, for stripes. `uv` is an
   * atlas rectangle, or a function that lays the texture out in world units.
   */
  sheet(
    surface: Surface,
    color: Paint | ((u: number, v: number) => Paint),
    point: (u: number, v: number) => At,
    nu: number,
    nv: number,
    { uv, closed = false }: { uv?: UvRect | ((u: number, v: number) => Vec2); closed?: boolean } = {},
  ) {
    const b = this.bucket(surface);
    const k = 1 / tileSize(surface);
    const on = (u: number, v: number) => up(point(u, v));
    const middle = on(0.5, 0.5);
    const lengthU = on(0, 0.5).distanceTo(middle) + middle.distanceTo(on(1, 0.5));
    const lengthV = on(0.5, 0).distanceTo(middle) + middle.distanceTo(on(0.5, 1));
    // Every point serves its neighbours too, so work them all out once.
    const points = Array.from({ length: (nu + 1) * (nv + 1) }, (_, n) => on((n % (nu + 1)) / nu, Math.floor(n / (nu + 1)) / nv));
    const p = (i: number, j: number) => points[j * (nu + 1) + i];
    const span = (from: Vector3, to: Vector3) => to.clone().sub(from);
    const paint = typeof color === "function" ? color : null;
    const flat = paint ? null : linear(color as Paint);
    this.mesh(b, nu, nv, true, (i, j) => {
      const at = p(i, j);
      const across = (row: number) => (closed ? span(p((i + nu - 1) % nu, row), p((i + 1) % nu, row)) : span(p(Math.max(i - 1, 0), row), p(Math.min(i + 1, nu), row)));
      let du = across(j);
      // Where the sheet runs to a point, take the direction from the next row.
      if (du.lengthSq() < 1e-9) du = across(j ? j - 1 : 1);
      const n = span(p(i, Math.max(j - 1, 0)), p(i, Math.min(j + 1, nv))).cross(du).normalize();
      const u = i / nu;
      const v = j / nv;
      const [s, t] =
        typeof uv === "function" ? uv(u, v).map((w) => w * k) : uv ? [uv[0] + (uv[2] - uv[0]) * u, uv[1] + (uv[3] - uv[1]) * v] : [u * lengthU * k, v * lengthV * k];
      return this.vertex(b, at.x, at.y, at.z, n.x, n.y, n.z, s, t, flat ?? linear(paint!(u, v)));
    });
  }

  /**
   * A flat four-cornered panel: top left, top right, bottom right, bottom left as seen from the
   * front. `normal` overrides the shading direction, in three.js axes.
   */
  quad(surface: Surface, color: Paint, corners: readonly [At, At, At, At], uv?: UvRect, normal?: Vec3) {
    const b = this.bucket(surface);
    const c = linear(color);
    const k = 1 / tileSize(surface);
    const p = corners.map(up);
    const across = p[1].clone().sub(p[0]);
    const down = p[3].clone().sub(p[0]);
    const n = normal ? new Vector3(...normal) : down.clone().cross(across).normalize();
    const rect = uv ?? [0, 0, across.length() * k, down.length() * k];
    const ids = p.map((q, i) => this.vertex(b, q.x, q.y, q.z, n.x, n.y, n.z, rect[i === 1 || i === 2 ? 2 : 0], rect[i > 1 ? 3 : 1], c));
    b.index.push(ids[0], ids[3], ids[2], ids[0], ids[2], ids[1]);
  }

  /** Any three.js geometry, centred on `at`. Textures are projected along its faces. */
  add(surface: Surface, color: Paint, geometry: BufferGeometry, at: At = [0, 0, 0], turn: number | Vec3 = 0) {
    const b = this.bucket(surface);
    const c = linear(color);
    const k = 1 / tileSize(surface);
    const { position, normal } = geometry.attributes;
    this.place(at, turn, () => {
      const first = b.position.length / 3;
      for (let i = 0; i < position.count; i++) {
        const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
        const [nx, ny, nz] = [normal.getX(i), normal.getY(i), normal.getZ(i)];
        const [ax, ay, az] = [Math.abs(nx), Math.abs(ny), Math.abs(nz)];
        const [u, v] = ay > ax && ay > az ? [x, z] : ax > az ? [z, y] : [x, y];
        this.vertex(b, x, y, z, nx, ny, nz, u * k, v * k, c);
      }
      const count = geometry.index?.count ?? position.count;
      for (let i = 0; i < count; i++) b.index.push(first + (geometry.index?.getX(i) ?? i));
    });
  }

  /**
   * A flat shape cut from board and stood upright facing south: `outline` in [across, up] from
   * `at`, `depth` thick with its back on `at`. `holes` are cut right through.
   */
  cutout(surface: Surface, color: Paint, at: At, outline: readonly Vec2[], depth: number, { turn = 0, bevel = 0, holes = [] }: { turn?: number | Vec3; bevel?: number; holes?: readonly (readonly Vec2[])[] } = {}) {
    const points = (list: readonly Vec2[]) => list.map(([x, y]) => new Vector3(x, y, 0));
    const shape = new Shape();
    points(outline).forEach((p, i) => (i ? shape.lineTo(p.x, p.y) : shape.moveTo(p.x, p.y)));
    for (const hole of holes) {
      const path = new Path();
      points(hole).forEach((p, i) => (i ? path.lineTo(p.x, p.y) : path.moveTo(p.x, p.y)));
      shape.holes.push(path);
    }
    const g = new ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 1 });
    if (bevel) g.translate(0, 0, bevel);
    this.add(surface, color, g, at, turn);
    g.dispose();
  }

  /** Lamplight around a point: it brightens the ground and anything low within `radius` at night. */
  pool(at: Vec2, radius: number, color: string) {
    const [x, , z] = this.world([at[0], at[1], 0]);
    this.pools.push({ center: [x, z], radius: radius * this.scale, color });
  }

  /** The glow around a bulb at night. */
  halo(at: At, size: number, color: string) {
    this.halos.push({ position: this.world(at), size: size * this.scale, color });
  }

  /** The finished meshes, one per surface, as bare arrays. */
  arrays(): PlainPart[] {
    return [...this.buckets].map(([surface, b]) => ({
      surface,
      position: new Float32Array(b.position),
      normal: new Float32Array(b.normal),
      uv: new Float32Array(b.uv),
      color: new Float32Array(b.color),
      index: b.position.length / 3 > 65535 ? new Uint32Array(b.index) : new Uint16Array(b.index),
    }));
  }

  /** The finished meshes, one per surface. */
  parts(): Part[] {
    return this.arrays().map((p) => ({ surface: p.surface, geometry: toGeometry(p) }));
  }
}

export function toGeometry({ position, normal, uv, color, index }: PlainPart): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new BufferAttribute(uv, 2));
  geometry.setAttribute("color", new BufferAttribute(color, 3));
  geometry.setIndex(new BufferAttribute(index, 1));
  return geometry;
}

/** Draws a model around the origin instead of somewhere in the city, for things that move. */
export function bake(draw: (k: Kit) => void): Part[] {
  const kit = new Kit(5, [0, 0]);
  draw(kit);
  return kit.parts();
}

/** Points along a circle or arc in the [across, up] plane, for `cutout`. Angles run anticlockwise from the right. */
export function arc(cx: number, cy: number, r: number, from = 0, to = TAU, steps = 16): Vec2[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / steps;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as Vec2;
  });
}
