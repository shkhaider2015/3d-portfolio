"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { InstancedMesh, Object3D } from "three";
import type { ThreeEvent } from "@react-three/fiber";
import type { SectionId } from "@/data/types";
import { GRID, ROAD_BOTTOM_Z, ROAD_TOP_Z, ROAD_VERTICAL_X } from "@/lib/world";
import { useCityStore } from "@/store/useCityStore";
import { palettes } from "./palette";
import { Pad } from "./primitives";

/** Ground pads for each zone. Clicking a pad sends the rickshaw there. */
const zonePads: { id: SectionId; gx: number; gy: number; w: number; d: number; color: string }[] = [
  { id: "experience", gx: 0, gy: 0, w: 16, d: 14, color: "#c4b08b" },
  { id: "work", gx: 18, gy: 0, w: 18, d: 14, color: "#c9b791" },
  { id: "skills", gx: 0, gy: 16, w: 16, d: 12, color: "#d2b487" },
  { id: "education", gx: 18, gy: 16, w: 10, d: 12, color: "#8fa86c" },
  { id: "services", gx: 28, gy: 16, w: 8, d: 12, color: "#c6b18a" },
  { id: "about", gx: 0, gy: 30, w: 23, d: 6, color: "#efd9a2" },
  { id: "contact", gx: 23, gy: 30, w: 13, d: 6, color: "#c4b08b" },
];

/** True when the pointer moved enough to count as a camera drag, not a click. */
export const wasDrag = (e: ThreeEvent<MouseEvent>) => e.delta > 6;

function RoadDashes() {
  const ref = useRef<InstancedMesh>(null);
  const dashes = useMemo(() => {
    const out: { x: number; z: number; rot: number }[] = [];
    for (let x = -GRID / 2 + 0.8; x < GRID / 2; x += 2.2) {
      if (Math.abs(x - ROAD_VERTICAL_X) > 1.4) {
        out.push({ x, z: ROAD_TOP_Z, rot: 0 });
        out.push({ x, z: ROAD_BOTTOM_Z, rot: 0 });
      }
    }
    for (let z = -GRID / 2 + 0.8; z < GRID / 2; z += 2.2) {
      if (Math.abs(z - ROAD_TOP_Z) > 1.4 && Math.abs(z - ROAD_BOTTOM_Z) > 1.4) out.push({ x: ROAD_VERTICAL_X, z, rot: Math.PI / 2 });
    }
    return out;
  }, []);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new Object3D();
    dashes.forEach((d, i) => {
      o.position.set(d.x, 0.035, d.z);
      o.rotation.set(-Math.PI / 2, 0, d.rot);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [dashes]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, dashes.length]}>
      <planeGeometry args={[1.1, 0.12]} />
      <meshBasicMaterial color="#e9c46a" />
    </instancedMesh>
  );
}

export function Ground() {
  const theme = useCityStore((s) => s.theme);
  const goTo = useCityStore((s) => s.goTo);
  const p = palettes[theme];
  return (
    <group>
      {/* Island block */}
      <mesh position={[0, -0.45, 0]}>
        <boxGeometry args={[GRID, 0.9, GRID]} />
        <meshStandardMaterial color={p.islandSide} flatShading roughness={1} />
      </mesh>
      <mesh position={[0, 0.005, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[GRID, GRID]} />
        <meshStandardMaterial color={p.island} roughness={1} />
      </mesh>
      {/* Foam where the sea meets the island and the sandy strip; waves poke through it. */}
      <mesh position={[0, -0.84, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[GRID + 1.6, GRID + 1.6]} />
        <meshStandardMaterial color="#e4eef0" roughness={1} />
      </mesh>
      <mesh position={[-6.5, -0.84, GRID / 2 + 1.2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[24.6, 4]} />
        <meshStandardMaterial color="#e4eef0" roughness={1} />
      </mesh>
      {/* Sandy strip beyond the beach edge */}
      <mesh position={[-6.5, -0.55, GRID / 2 + 1.2]}>
        <boxGeometry args={[23, 0.6, 2.4]} />
        <meshStandardMaterial color="#e6cf98" flatShading roughness={1} />
      </mesh>

      {zonePads.map((z) => (
        <Pad
          key={z.id}
          gx={z.gx}
          gy={z.gy}
          w={z.w}
          d={z.d}
          color={z.color}
          onClick={(e) => {
            if (wasDrag(e)) return;
            e.stopPropagation();
            goTo(z.id);
          }}
        />
      ))}

      {/* Roads */}
      <Pad gx={0} gy={14} w={36} d={2} color="#3a3e4c" y={0.025} />
      <Pad gx={0} gy={28} w={36} d={2} color="#3a3e4c" y={0.025} />
      <Pad gx={16} gy={0} w={2} d={36} color="#3a3e4c" y={0.026} />
      <RoadDashes />
    </group>
  );
}
