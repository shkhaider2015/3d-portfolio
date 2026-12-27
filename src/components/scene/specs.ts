import { recipes, type RecipeName } from "./recipes";

/*
 * What things are made of. Each surface is one shared material; the colour of an object
 * comes from its vertices (see `kit.ts`), so any number of colours costs no extra draws.
 * `surfaces.ts` makes the materials. The city's builders run in a worker and need only this.
 */

interface SurfaceSpec {
  texture?: RecipeName;
  roughness: number;
  metalness?: number;
  /** The texture's grain follows the longest side of each box. */
  grain?: boolean;
  /** Seen from both sides. */
  double?: boolean;
  /** Ground, glass and lights cast no shadow. */
  shadowless?: boolean;
}

export const specs = {
  plaster: { texture: "plaster", roughness: 0.9 },
  concrete: { texture: "concrete", roughness: 0.92 },
  brick: { texture: "brick", roughness: 0.9 },
  clay: { texture: "clay", roughness: 0.75 },
  corrugated: { texture: "corrugated", roughness: 0.5, metalness: 0.35 },
  wood: { texture: "wood", roughness: 0.75, grain: true },
  fabric: { texture: "fabric", roughness: 0.95, double: true },
  rock: { texture: "rock", roughness: 0.95 },
  bark: { texture: "bark", roughness: 0.95 },
  asphalt: { texture: "asphalt", roughness: 0.88, shadowless: true },
  sand: { texture: "sand", roughness: 1, shadowless: true },
  earth: { texture: "earth", roughness: 1, shadowless: true },
  grass: { texture: "grass", roughness: 1, shadowless: true },
  slabs: { texture: "slabs", roughness: 0.85, shadowless: true },
  pavers: { texture: "pavers", roughness: 0.88, shadowless: true },
  /** Unglazed plain things: rubber, clay pots, fruit, skin. */
  matte: { roughness: 0.88 },
  /** Painted metal and plastic. */
  paint: { roughness: 0.42, metalness: 0.05 },
  metal: { roughness: 0.38, metalness: 0.8 },
  /** Car windows, lenses, solar glass, glazed pots. */
  gloss: { roughness: 0.1, metalness: 0.1 },
  /** Glass you can see through: windscreens, the phone booth. */
  clear: { roughness: 0.04, shadowless: true },
  /** Building windows, from the pane atlas. */
  glass: { roughness: 0.1, shadowless: true },
  /** Posters, signs and labels, from the print atlas. */
  print: { roughness: 0.7, shadowless: true },
  /** Printed signs lit from behind at night. */
  lightbox: { roughness: 0.6, shadowless: true },
  /** Leaves, fronds and grass blades, from the leaf atlas. */
  leaf: { roughness: 0.75, double: true },
  /** Bulbs and neon. */
  glow: { roughness: 1, shadowless: true },
} satisfies Record<string, SurfaceSpec>;

export type Surface = keyof typeof specs;
export const surfaceSpecs: Record<Surface, SurfaceSpec> = specs;

/** World units one repeat of a surface's texture covers. */
export function tileSize(surface: Surface): number {
  const { texture } = surfaceSpecs[surface];
  return texture ? recipes[texture].tile : 1;
}
