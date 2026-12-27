"use client";

import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { BufferAttribute, Group, Mesh, PlaneGeometry } from "three";
import { surfaceSpecs, type Surface } from "./specs";
import { surfaceMaterial } from "./surfaces";

/**
 * Compiles every shader while a worker is still building the city, with a small mesh of each
 * surface standing in for it. Goes last in the scene, after the lights and the sky that the
 * shaders depend on.
 *
 * drei's `<Preload all>` is no substitute: it draws the scene into a cube map, with a second
 * set of shaders that nothing else uses.
 */
export function CompileShaders() {
  const get = useThree((s) => s.get);
  useLayoutEffect(() => {
    const { gl, scene, camera } = get();
    const geometry = new PlaneGeometry();
    geometry.setAttribute("color", new BufferAttribute(new Float32Array(geometry.attributes.position.count * 3), 3));
    const samples = new Group();
    for (const surface of Object.keys(surfaceSpecs) as Surface[]) {
      const sample = new Mesh(geometry, surfaceMaterial(surface));
      sample.frustumCulled = false;
      samples.add(sample);
    }
    scene.add(samples);
    // Send them all off first, so that they are compiled side by side, then finish by drawing.
    gl.compile(scene, camera);
    gl.render(scene, camera);
    scene.remove(samples);
    geometry.dispose();
  }, [get]);
  return null;
}
