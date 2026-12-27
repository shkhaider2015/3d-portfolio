"use client";

import type { ThreeElements } from "@react-three/fiber";
import { BoxGeometry, MeshStandardMaterial } from "three";
import { blockCenter } from "@/lib/world";

/** Shared unit cube, scaled per block. */
export const unitBox = new BoxGeometry(1, 1, 1);

const materials = new Map<string, MeshStandardMaterial>();

/** One flat-shaded material per colour, shared across the whole scene. */
export function flatMaterial(color: string): MeshStandardMaterial {
  let m = materials.get(color);
  if (!m) {
    m = new MeshStandardMaterial({ color, flatShading: true, roughness: 0.92, metalness: 0 });
    materials.set(color, m);
  }
  return m;
}

type MeshProps = Omit<ThreeElements["mesh"], "position" | "scale">;

/** A box placed in grid units: (gx, gy) is its north-west corner, z0 its base height. */
export function Block({
  gx,
  gy,
  w,
  d,
  h,
  z0 = 0,
  color,
  ...rest
}: { gx: number; gy: number; w: number; d: number; h: number; z0?: number; color: string } & MeshProps) {
  const [x, y, z] = blockCenter({ gx, gy, w, d, h, z0 });
  return <mesh position={[x, y, z]} scale={[w, h, d]} geometry={unitBox} material={flatMaterial(color)} {...rest} />;
}
