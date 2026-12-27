import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from "three";
import { bakeTexture, type RecipeName, type Texels, type TextureName } from "./recipes";

/*
 * The surface textures, ready for materials. A worker bakes them while the main thread sets
 * up the scene, so each starts out as a single texel and gets its real ones when they arrive.
 */

const arrived = new Map<TextureName, Texels>();
const waiting = new Map<TextureName, (texels: Texels) => void>();

function deliver(name: TextureName, texels: Texels) {
  const take = waiting.get(name);
  waiting.delete(name);
  if (take) take(texels);
  else arrived.set(name, texels);
}

function startBaker(): Worker | null {
  if (typeof Worker === "undefined") return null;
  try {
    const worker = new Worker(new URL("./textures.worker.ts", import.meta.url));
    worker.onmessage = ({ data }: MessageEvent<{ name: TextureName; texels: Texels }>) => deliver(data.name, data.texels);
    worker.onerror = () => {
      baker = null;
      for (const name of [...waiting.keys()]) deliver(name, bakeTexture(name));
    };
    return worker;
  } catch {
    return null;
  }
}

/** Null where workers don't run: textures are then baked here, on first use. */
let baker = startBaker();

/** Hands over a texture's texels: at once if they are here, else as soon as they are. */
function whenBaked(name: TextureName, take: (texels: Texels) => void) {
  waiting.set(name, take);
  const texels = arrived.get(name) ?? (baker ? null : bakeTexture(name));
  arrived.delete(name);
  if (texels) deliver(name, texels);
}

/** A tiling texture that is one texel for now. */
function repeating(...texel: [number, number, number, number]): DataTexture {
  const t = new DataTexture(new Uint8Array(texel), 1, 1);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

function fill(t: DataTexture, data: Texels["color"], size: number) {
  // The graphics card fixes a texture's size on first use, so let go of the small one.
  t.dispose();
  t.image = { data: new Uint8Array(data.buffer), width: size, height: size };
  t.needsUpdate = true;
}

type SurfaceTextures = { map: DataTexture; normalMap: DataTexture };
const made = new Map<RecipeName, SurfaceTextures>();

/** The colour and normal maps of a recipe, shared by all who ask. */
export function surfaceTextures(name: RecipeName): SurfaceTextures {
  let textures = made.get(name);
  if (!textures) {
    const map = repeating(255, 255, 255, 255);
    map.colorSpace = SRGBColorSpace;
    const normalMap = repeating(128, 128, 255, 255);
    whenBaked(name, ({ size, color, normal }) => {
      fill(map, color, size);
      fill(normalMap, normal, size);
    });
    textures = { map, normalMap };
    made.set(name, textures);
  }
  return textures;
}

/** Wind ripples for the sea: the slope in red, green and blue, the height in alpha. */
export function rippleTexture(): DataTexture {
  const ripples = repeating(128, 128, 255, 128);
  whenBaked("ripples", ({ size, normal }) => fill(ripples, normal, size));
  return ripples;
}
