"use client";

import type { ThreeElements } from "@react-three/fiber";
import { HALF } from "@/lib/world";
import type { At, Part, Size } from "./kit";
import { unitBox } from "./primitives";
import { surfaceSpecs } from "./specs";
import { surfaceMaterial } from "./surfaces";

/** For meshes the pointer passes straight through. */
export const ignorePointer = () => undefined;

/**
 * Meshes made with a `Kit`. The pointer passes straight through them; pair them with <Hit>.
 * Shadows are drawn once, for a city that stands still, so things that move must cast none.
 */
export function Baked({ parts, shadow = true, order = 0 }: { parts: Part[]; shadow?: boolean; order?: number }) {
  return parts.map(({ surface, geometry }) => (
    <mesh
      key={surface}
      geometry={geometry}
      material={surfaceMaterial(surface)}
      castShadow={shadow && !surfaceSpecs[surface].shadowless}
      receiveShadow={surface !== "glow"}
      renderOrder={order}
      raycast={ignorePointer}
    />
  ));
}

/**
 * An invisible box that catches the pointer for the scenery around it, in grid units: `at` is
 * its north-west corner at base height. Hidden meshes are never drawn but can still be hit.
 */
export function Hit({ at: [gx, gy, z], size: [w, d, h], ...rest }: { at: At; size: Size } & Omit<ThreeElements["mesh"], "position" | "scale">) {
  return <mesh visible={false} position={[gx + w / 2 - HALF, z + h / 2, gy + d / 2 - HALF]} scale={[w, h, d]} geometry={unitBox} {...rest} />;
}
