import { rng } from "@/lib/random";

/*
 * Tileable surface textures, worked out in code so nothing has to be downloaded. A recipe
 * gives each texel a colour and a height; the height becomes a normal map. Colours sit just
 * under white, because a mesh's own colour is multiplied in on top.
 *
 * A worker runs this file (see `textures.ts`), so keep three.js and the page out of it.
 */

const SIZE = 512;
const MASK = SIZE - 1;

/** Fractal noise in 0..1 that wraps at its edges. `cx` and `cy` set how many blotches fit across and down. */
function fractal(cx: number, cy: number, octaves: number, seed: number): Float32Array {
  const rand = rng(seed);
  const out = new Float32Array(SIZE * SIZE);
  let amplitude = 1;
  for (let o = 0; o < octaves; o++) {
    const w = cx << o;
    const h = cy << o;
    const lattice = Float32Array.from({ length: w * h }, rand);
    // Where each column falls between lattice points is the same on every row.
    const left = new Uint16Array(SIZE);
    const right = new Uint16Array(SIZE);
    const across = new Float64Array(SIZE);
    for (let x = 0; x < SIZE; x++) {
      const fx = (x / SIZE) * w;
      left[x] = Math.floor(fx);
      right[x] = (left[x] + 1) % w;
      across[x] = (fx - left[x]) ** 2 * (3 - 2 * (fx - left[x]));
    }
    for (let y = 0; y < SIZE; y++) {
      const fy = (y / SIZE) * h;
      const y0 = Math.floor(fy);
      const ty = (fy - y0) ** 2 * (3 - 2 * (fy - y0));
      const above = y0 * w;
      const below = ((y0 + 1) % h) * w;
      for (let x = 0; x < SIZE; x++) {
        const tx = across[x];
        const a = lattice[above + left[x]];
        const b = lattice[above + right[x]];
        const c = lattice[below + left[x]];
        const d = lattice[below + right[x]];
        out[y * SIZE + x] += amplitude * (a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty);
      }
    }
    amplitude *= 0.5;
  }
  let min = Infinity;
  let max = -Infinity;
  for (const v of out) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - min) / (max - min);
  return out;
}

type Look = (u: number, v: number) => number;

/** A noise field, worked out on first use and shared by every recipe that reads it. */
function field(cx: number, cy: number, octaves: number, seed: number): Look {
  let data: Float32Array | null = null;
  return (u, v) => {
    data ??= fractal(cx, cy, octaves, seed);
    return data[(((v * SIZE) & MASK) << 9) | ((u * SIZE) & MASK)];
  };
}

const blotch = field(4, 4, 6, 11); // broad stains
const patch = field(3, 3, 3, 23); // very soft, large patches
const grain = field(128, 128, 2, 37); // fine grit
const streak = field(40, 2, 4, 41); // long marks running down
const fibre = field(3, 96, 3, 53); // long marks running across

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** A steady random number for a cell, for bricks, tiles and slabs. */
const cell = (i: number, j: number) => {
  const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
/** Dark hairline cracks: where a noise field crosses its middle. */
const crack = (u: number, v: number, width: number) => 1 - smooth(0, width, Math.abs(blotch(u, v) - 0.5));

/** Red, green and blue in 0..1 (sRGB), then height in 0..1. */
type Texel = [r: number, g: number, b: number, h: number];

interface Recipe {
  /** Texels along a side. */
  size: 256 | 512;
  /** World units one tile covers. */
  tile: number;
  /** World units between the lowest and highest point. */
  relief: number;
  texel: (u: number, v: number, out: Texel) => void;
}

const grey = (out: Texel, tone: number, h: number) => {
  out[0] = out[1] = out[2] = tone;
  out[3] = h;
};
const tinted = (out: Texel, r: number, g: number, b: number, tone: number, h: number) => {
  out[0] = r * tone;
  out[1] = g * tone;
  out[2] = b * tone;
  out[3] = h;
};

export const recipes = {
  /** Painted render: faint stains, rain marks running down, trowel texture. */
  plaster: {
    size: 512,
    tile: 6,
    relief: 0.01,
    texel: (u, v, out) => {
      const rain = Math.max(0, streak(u, v) - 0.58) * 0.5 * smooth(0.25, 0.7, blotch(u * 2, v * 2));
      const tone = 0.99 - 0.17 * smooth(0.35, 0.95, blotch(u, v)) - rain + (grain(u, v) - 0.5) * 0.05;
      tinted(out, 1, 0.992, 0.975, tone, blotch(u * 4, v * 4) * 0.6 + grain(u, v) * 0.4);
    },
  },
  concrete: {
    size: 256,
    tile: 4,
    relief: 0.014,
    texel: (u, v, out) => {
      const pores = smooth(0.8, 0.95, grain(u, v)) * 0.16;
      const tone = 0.97 - 0.22 * blotch(u, v) - 0.1 * patch(u, v) - pores + (grain(u * 2, v * 2) - 0.5) * 0.05;
      grey(out, tone, 0.6 - pores * 2.5 + blotch(u * 3, v * 3) * 0.35);
    },
  },
  /** Running-bond brickwork with pale mortar. Carries its own colour. */
  brick: {
    size: 256,
    tile: 1.32,
    relief: 0.014,
    texel: (u, v, out) => {
      const row = Math.floor(v * 16);
      const x = u * 6 + (row % 2) * 0.5;
      const col = Math.floor(x) % 6;
      const edge = Math.min(Math.min(x % 1, 1 - (x % 1)) * 2.6, Math.min((v * 16) % 1, 1 - ((v * 16) % 1)));
      const brick = smooth(0.04, 0.14, edge + (grain(u, v) - 0.5) * 0.07);
      const pick = cell(col, row);
      const tone = 0.78 + pick * 0.22 - blotch(u, v) * 0.14 + (grain(u, v) - 0.5) * 0.12;
      out[0] = (0.79 * tone) * brick + 0.68 * (1 - brick);
      out[1] = ((0.33 + pick * 0.05) * tone) * brick + 0.6 * (1 - brick);
      out[2] = ((0.25 + pick * 0.03) * tone) * brick + 0.51 * (1 - brick);
      out[3] = brick * (0.8 + pick * 0.2) - grain(u, v) * 0.12;
    },
  },
  /** Barrel roof tiles in overlapping rows; v runs down the slope. Carries its own colour. */
  clay: {
    size: 256,
    tile: 1.4,
    relief: 0.062,
    texel: (u, v, out) => {
      const col = Math.floor(u * 8);
      const row = Math.floor(v * 6);
      const across = (u * 8) % 1;
      const down = (v * 6) % 1;
      const barrel = Math.sin(across * Math.PI);
      const pick = cell(col, row + 7);
      const lip = smooth(0, 0.1, down);
      const tone = (0.72 + pick * 0.26) * (0.5 + 0.5 * smooth(0, 0.45, barrel)) * (0.62 + 0.38 * lip) - blotch(u, v) * 0.12;
      tinted(out, 0.86, 0.47 + pick * 0.06, 0.34 + pick * 0.05, tone + (grain(u, v) - 0.5) * 0.06, barrel * 0.62 + (1 - down) * 0.38 * lip);
    },
  },
  /** Corrugated sheet; the ridges run along v. */
  corrugated: {
    size: 256,
    tile: 1.44,
    relief: 0.05,
    texel: (u, v, out) => {
      const ridge = 0.5 + 0.5 * Math.cos(u * 9 * Math.PI * 2);
      const rust = smooth(0.55, 0.95, streak(u, v)) * smooth(0.35, 0.8, blotch(u, v)) * 0.8;
      const tone = 0.82 + 0.18 * ridge - streak(u + 0.5, v) * 0.12;
      out[0] = tone * (1 - rust * 0.25);
      out[1] = tone * (1 - rust * 0.55);
      out[2] = tone * (1 - rust * 0.75);
      out[3] = ridge;
    },
  },
  /** Timber; the grain runs along u. */
  wood: {
    size: 256,
    tile: 1.6,
    relief: 0.012,
    texel: (u, v, out) => {
      const f = fibre(u, v);
      const tone = 1 - 0.42 * smooth(0.35, 0.85, f) - 0.12 * blotch(u, v);
      tinted(out, 1, 0.97, 0.93, tone, 1 - f);
    },
  },
  asphalt: {
    size: 512,
    tile: 5,
    relief: 0.022,
    texel: (u, v, out) => {
      const chips = grain(u, v);
      const split = crack(u, v, 0.012) * smooth(0.5, 0.75, patch(u, v));
      const tone = 0.72 + (chips - 0.5) * 0.42 + (blotch(u * 2, v * 2) - 0.5) * 0.24 - split * 0.4;
      tinted(out, 1, 0.985, 0.965, tone, chips - split);
    },
  },
  sand: {
    size: 512,
    tile: 6,
    relief: 0.07,
    texel: (u, v, out) => {
      const bend = blotch(u, v) * 1.6 + patch(u, v) * 1.2;
      const ripple = 0.5 + 0.5 * Math.sin((v * 17 + bend) * Math.PI * 2);
      const calm = smooth(0.3, 0.75, blotch(u + 0.37, v + 0.61));
      const tone = 0.93 - blotch(u * 2, v * 2) * 0.11 + (grain(u, v) - 0.5) * 0.1 + ripple * 0.045 * (1 - calm);
      tinted(out, 1, 0.985, 0.95, tone, ripple * 0.42 * (1 - calm) + blotch(u * 3, v * 3) * 0.5 + grain(u, v) * 0.14);
    },
  },
  /** Packed, dusty ground with small stones. */
  earth: {
    size: 256,
    tile: 5,
    relief: 0.04,
    texel: (u, v, out) => {
      const stones = smooth(0.78, 0.9, grain(u * 0.5, v * 0.5));
      const tone = 0.94 - blotch(u, v) * 0.24 + (grain(u, v) - 0.5) * 0.12 + stones * 0.08;
      tinted(out, 1, 0.975, 0.94, tone, blotch(u * 2, v * 2) * 0.6 + stones * 0.4);
    },
  },
  /** Mown lawn with dry patches. Carries its own colour. */
  grass: {
    size: 256,
    tile: 4,
    relief: 0.06,
    texel: (u, v, out) => {
      const blade = grain(u, v) * 0.75 + blotch(u * 5, v * 5) * 0.25;
      const dry = smooth(0.45, 0.85, blotch(u, v));
      const tone = 0.58 + blade * 0.46;
      tinted(out, 0.5 + dry * 0.24, 0.64 + dry * 0.04, 0.29 + dry * 0.08, tone, blade);
    },
  },
  /** Square paving slabs with open joints. */
  slabs: {
    size: 256,
    tile: 2.4,
    relief: 0.03,
    texel: (u, v, out) => {
      const x = u * 4;
      const y = v * 4;
      const edge = Math.min(x % 1, 1 - (x % 1), y % 1, 1 - (y % 1));
      const slab = smooth(0.018, 0.045, edge);
      const pick = cell(Math.floor(x), Math.floor(y) + 3);
      const tone = (0.84 + pick * 0.14 - blotch(u, v) * 0.16 + (grain(u, v) - 0.5) * 0.07) * (0.55 + 0.45 * slab);
      tinted(out, 1, 0.985, 0.955, tone, slab * (0.8 + pick * 0.2));
    },
  },
  /** Small two-tone concrete pavers laid in pairs, as on Karachi footpaths. */
  pavers: {
    size: 256,
    tile: 1.6,
    relief: 0.022,
    texel: (u, v, out) => {
      const bx = Math.floor(u * 6);
      const by = Math.floor(v * 6);
      const turned = (bx + by) % 2 === 1;
      const x = (u * 6) % 1;
      const y = (v * 6) % 1;
      const s = turned ? x * 2 : x;
      const t = turned ? y : y * 2;
      const edge = Math.min(Math.min(s % 1, 1 - (s % 1)) * (turned ? 0.5 : 1), Math.min(t % 1, 1 - (t % 1)) * (turned ? 1 : 0.5));
      const block = smooth(0.02, 0.07, edge);
      const pick = cell(bx * 2 + (turned ? Math.floor(s) : 0), by * 2 + (turned ? 0 : Math.floor(t)) + 5);
      const tone = (0.8 + pick * 0.16 - blotch(u, v) * 0.14 + (grain(u, v) - 0.5) * 0.1) * (0.5 + 0.5 * block);
      const red = turned ? 1 : 0.6;
      out[0] = tone;
      out[1] = tone * (0.93 - 0.13 * red);
      out[2] = tone * (0.87 - 0.2 * red);
      out[3] = block * (0.85 + pick * 0.15);
    },
  },
  /** Woven cloth with soft folds. */
  fabric: {
    size: 256,
    tile: 0.9,
    relief: 0.007,
    texel: (u, v, out) => {
      const weave = 0.5 + 0.25 * Math.sin(u * 64 * Math.PI * 2) + 0.25 * Math.sin(v * 64 * Math.PI * 2);
      const tone = 0.98 - patch(u, v) * 0.16 - weave * 0.05 - blotch(u, v) * 0.07;
      grey(out, tone, patch(u, v) * 0.85 + weave * 0.15);
    },
  },
  rock: {
    size: 256,
    tile: 2,
    relief: 0.14,
    texel: (u, v, out) => {
      const ridge = Math.abs(blotch(u, v) - 0.5) * 2;
      const tone = 0.62 + ridge * 0.36 + (grain(u, v) - 0.5) * 0.16;
      tinted(out, 1, 0.97, 0.92, tone, ridge * 0.7 + blotch(u * 3, v * 3) * 0.3);
    },
  },
  /** Bark; the ridges run along v. */
  bark: {
    size: 256,
    tile: 1,
    relief: 0.06,
    texel: (u, v, out) => {
      const ridge = streak(u, v);
      grey(out, 0.6 + ridge * 0.4 - blotch(u, v) * 0.12, ridge);
    },
  },
} satisfies Record<string, Recipe>;

export type RecipeName = keyof typeof recipes;

/** Colour and normal texels as RGBA bytes, with row 0 at v = 0. */
export interface Texels {
  size: number;
  color: Uint8ClampedArray<ArrayBuffer>;
  normal: Uint8ClampedArray<ArrayBuffer>;
}

function bakeRecipe({ size, tile, relief, texel }: Recipe): Texels {
  // Clamped arrays round and clip on write, which keeps the inner loops short.
  const color = new Uint8ClampedArray(size * size * 4);
  const normal = new Uint8ClampedArray(size * size * 4);
  const height = new Float32Array(size * size);
  const out: Texel = [0, 0, 0, 0];
  for (let y = 0, i = 0; y < size; y++) {
    for (let x = 0; x < size; x++, i++) {
      texel(x / size, y / size, out);
      color[i * 4] = out[0] * 255;
      color[i * 4 + 1] = out[1] * 255;
      color[i * 4 + 2] = out[2] * 255;
      color[i * 4 + 3] = 255;
      height[i] = out[3];
    }
  }
  const slope = (relief * size) / (2 * tile);
  const wrap = size - 1;
  for (let y = 0, i = 0; y < size; y++) {
    for (let x = 0; x < size; x++, i++) {
      const dx = (height[y * size + ((x + 1) & wrap)] - height[y * size + ((x - 1) & wrap)]) * slope;
      const dy = (height[((y + 1) & wrap) * size + x] - height[((y - 1) & wrap) * size + x]) * slope;
      const n = 127.5 / Math.sqrt(dx * dx + dy * dy + 1);
      normal[i * 4] = 127.5 - dx * n;
      normal[i * 4 + 1] = 127.5 - dy * n;
      normal[i * 4 + 2] = 127.5 + n;
      normal[i * 4 + 3] = 255;
    }
  }
  return { size, color, normal };
}

/** Wind ripples for the sea: the slope in the normal's red, green and blue, the height in its alpha. */
function bakeRipples(): Texels {
  const size = 256;
  const swell = field(7, 4, 4, 67);
  // Folding the noise at its middle gives waves their narrow crests.
  const crest = (u: number, v: number) => 1 - Math.abs(swell(u, v) * 2 - 1);
  const texels = bakeRecipe({ size, tile: 1, relief: 0.03, texel: (u, v, out) => void (out[3] = crest(u, v)) });
  for (let y = 0, i = 3; y < size; y++) {
    for (let x = 0; x < size; x++, i += 4) texels.normal[i] = 255 * crest(x / size, y / size);
  }
  return texels;
}

export type TextureName = RecipeName | "ripples";
export const textureNames = [...Object.keys(recipes), "ripples"] as TextureName[];

/** Works out one texture. All of them together take a good part of a second. */
export const bakeTexture = (name: TextureName) => (name === "ripples" ? bakeRipples() : bakeRecipe(recipes[name]));
