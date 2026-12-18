"use client";

import type { ThreeElements } from "@react-three/fiber";
import { BoxGeometry, MeshStandardMaterial } from "three";
import { blockCenter, toWorld, type BlockSpec } from "@/lib/world";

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

/** Only the geometry and colour of a block spec, ready to spread into <Block>. */
export const specProps = (b: BlockSpec) => ({ gx: b.gx, gy: b.gy, w: b.w, d: b.d, h: b.h, z0: b.z0, color: b.color });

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

/** A flat rectangle lying on the ground, in grid units. */
export function Pad({
  gx,
  gy,
  w,
  d,
  color,
  y = 0.01,
  ...rest
}: { gx: number; gy: number; w: number; d: number; color: string; y?: number } & MeshProps) {
  const [x, z] = toWorld(gx + w / 2, gy + d / 2);
  return (
    <mesh position={[x, y, z]} rotation-x={-Math.PI / 2} {...rest}>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial color={color} flatShading roughness={1} />
    </mesh>
  );
}

/** Low-poly tree: a trunk and a faceted canopy. */
export function Tree({ gx, gy, scale = 1 }: { gx: number; gy: number; scale?: number }) {
  const [x, z] = toWorld(gx, gy);
  return (
    <group position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 0.45, 0]} material={flatMaterial("#7a5134")}>
        <cylinderGeometry args={[0.12, 0.16, 0.9, 5]} />
      </mesh>
      <mesh position={[0, 1.35, 0]} material={flatMaterial("#4f8f5a")}>
        <icosahedronGeometry args={[0.75, 0]} />
      </mesh>
    </group>
  );
}
