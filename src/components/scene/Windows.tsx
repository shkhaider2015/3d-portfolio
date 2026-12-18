"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { Color, InstancedMesh, Object3D } from "three";
import { toWorld, windowedBlocks, windowsFor } from "@/lib/world";
import { useCityStore } from "@/store/useCityStore";
import { palettes } from "./palette";
import { flatMaterial } from "./primitives";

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

/** Split AC units hung beside some windows on the east faces, one instanced mesh. */
export function ACUnits() {
  const ref = useRef<InstancedMesh>(null);
  const spots = useMemo(() => {
    const out: [number, number, number][] = [];
    windowedBlocks.forEach((b, n) => {
      const z0 = b.z0 ?? 0;
      const top = z0 + b.h;
      let row = 0;
      for (let y = z0 + 0.8; y + 0.7 <= top - 0.3; y += 1.3) {
        let k = 0;
        for (let gy = b.gy + 1.3; gy + 0.25 <= b.gy + b.d - 0.3; gy += 1.1) {
          if ((k * 3 + row * 2 + n) % 4 === 0) {
            const [x, z] = toWorld(b.gx + b.w + 0.15, gy);
            out.push([x, y + 0.25, z]);
          }
          k++;
        }
        row++;
      }
    });
    return out;
  }, []);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new Object3D();
    spots.forEach((p, i) => {
      o.position.set(...p);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [spots]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, spots.length]} material={flatMaterial("#e4e1d8")}>
      <boxGeometry args={[0.3, 0.28, 0.44]} />
    </instancedMesh>
  );
}
