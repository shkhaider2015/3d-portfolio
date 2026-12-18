"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { Color, InstancedMesh, Object3D } from "three";
import { windowedBlocks, windowsFor } from "@/lib/world";
import { useCityStore } from "@/store/useCityStore";
import { palettes } from "./palette";

/** Every building window in the city, drawn as one instanced mesh. */
export function Windows() {
  const ref = useRef<InstancedMesh>(null);
  const theme = useCityStore((s) => s.theme);
  const spots = useMemo(() => windowedBlocks.flatMap(windowsFor), []);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new Object3D();
    spots.forEach((s, i) => {
      o.position.set(...s.position);
      o.rotation.set(0, s.rotationY, 0);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [spots]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const p = palettes[theme];
    const lit = new Color(p.windowLit);
    const dark = new Color(p.windowDark);
    spots.forEach((s, i) => mesh.setColorAt(i, p.night && s.lit ? lit : dark));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [spots, theme]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, spots.length]} frustumCulled={false}>
      <planeGeometry args={[0.6, 0.7]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}
