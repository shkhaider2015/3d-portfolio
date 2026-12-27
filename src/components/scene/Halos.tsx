"use client";

import { useMemo } from "react";
import { AdditiveBlending, Color, InstancedBufferAttribute, InstancedBufferGeometry, PlaneGeometry, ShaderMaterial } from "three";
import { useCityStore } from "@/store/useCityStore";
import type { Halo } from "./kit";
import { palettes } from "./palette";

const vertexShader = /* glsl */ `
  attribute vec4 spot;
  attribute vec3 tint;
  varying vec2 vAt;
  varying vec3 vTint;
  varying float vFog;
  void main() {
    vAt = position.xy * 2.0;
    vTint = tint;
    vec4 mv = modelViewMatrix * vec4(spot.xyz, 1.0);
    vFog = smoothstep(110.0, 330.0, -mv.z);
    // Lift the glow towards the viewer so the lamp and the wall behind it don't cut into it.
    mv.xyz *= 1.0 - (0.2 + 0.35 * spot.w) / length(mv.xyz);
    mv.xy += position.xy * spot.w;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec2 vAt;
  varying vec3 vTint;
  varying float vFog;
  void main() {
    float r = min(length(vAt), 1.0);
    float glow = exp(-r * r * 26.0) * 0.75 + pow(1.0 - r, 2.6) * 0.34;
    gl_FragColor = vec4(vTint * glow * (1.0 - vFog), 1.0);
    #include <colorspace_fragment>
  }
`;

const material = new ShaderMaterial({ vertexShader, fragmentShader, blending: AdditiveBlending, transparent: true, depthWrite: false, fog: false });

/** The glow seen around every bulb at night, all in one draw. Each faces the camera. */
export function Halos({ halos }: { halos: Halo[] }) {
  const night = useCityStore((s) => palettes[s.theme].night);
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(1, 1);
    const g = new InstancedBufferGeometry();
    g.index = plane.index;
    g.setAttribute("position", plane.getAttribute("position"));
    g.setAttribute("spot", new InstancedBufferAttribute(new Float32Array(halos.flatMap((h) => [...h.position, h.size])), 4));
    g.setAttribute("tint", new InstancedBufferAttribute(new Float32Array(halos.flatMap((h) => new Color(h.color).toArray())), 3));
    g.instanceCount = halos.length;
    return g;
  }, [halos]);
  return <mesh visible={night} geometry={geometry} material={material} frustumCulled={false} renderOrder={5} />;
}
