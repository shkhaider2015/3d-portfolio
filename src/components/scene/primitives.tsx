"use client";

import type { ThreeElements } from "@react-three/fiber";
import { BoxGeometry, Color, MeshStandardMaterial } from "three";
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

/** A colour darkened (f < 1) or lightened (f > 1), as a hex string. */
export function shade(color: string, f: number): string {
  return `#${new Color(color).multiplyScalar(f).getHexString()}`;
}

type Footprint = Pick<BlockSpec, "gx" | "gy" | "w" | "d" | "h" | "z0" | "color">;

/** A low wall around the edge of a flat roof. */
export function Parapet({ b, h = 0.28, t = 0.14 }: { b: Footprint; h?: number; t?: number }) {
  const top = (b.z0 ?? 0) + b.h;
  const color = shade(b.color, 0.82);
  return (
    <>
      <Block gx={b.gx} gy={b.gy} w={b.w} d={t} h={h} z0={top} color={color} />
      <Block gx={b.gx} gy={b.gy + b.d - t} w={b.w} d={t} h={h} z0={top} color={color} />
      <Block gx={b.gx} gy={b.gy + t} w={t} d={b.d - 2 * t} h={h} z0={top} color={color} />
      <Block gx={b.gx + b.w - t} gy={b.gy + t} w={t} d={b.d - 2 * t} h={h} z0={top} color={color} />
    </>
  );
}

/** A darker base course that the building stands on. */
export function Plinth({ b }: { b: Footprint }) {
  return <Block gx={b.gx - 0.08} gy={b.gy - 0.08} w={b.w + 0.16} d={b.d + 0.16} h={0.32} color={shade(b.color, 0.68)} />;
}

/** Rooftop water tank on a small stand. */
export function WaterTank({ gx, gy, z0, color = "#2f3140" }: { gx: number; gy: number; z0: number; color?: string }) {
  const [x, z] = toWorld(gx, gy);
  return (
    <group position={[x, z0, z]}>
      <mesh position={[0, 0.1, 0]} scale={[0.62, 0.2, 0.62]} geometry={unitBox} material={flatMaterial("#5b5f73")} />
      <mesh position={[0, 0.48, 0]} material={flatMaterial(color)}>
        <cylinderGeometry args={[0.3, 0.3, 0.56, 8]} />
      </mesh>
      <mesh position={[0, 0.8, 0]} material={flatMaterial(color)}>
        <cylinderGeometry args={[0.13, 0.2, 0.08, 8]} />
      </mesh>
    </group>
  );
}
