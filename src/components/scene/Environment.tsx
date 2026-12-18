"use client";

import { Stars } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BackSide, Color, Mesh, PlaneGeometry } from "three";
import { useCityStore } from "@/store/useCityStore";
import { palettes } from "./palette";

const skyVertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const skyFragment = /* glsl */ `
  uniform vec3 top;
  uniform vec3 mid;
  uniform vec3 bottom;
  varying vec3 vDir;
  void main() {
    float h = vDir.y;
    vec3 c = h > 0.12
      ? mix(mid, top, smoothstep(0.12, 0.55, h))
      : mix(bottom, mid, smoothstep(-0.02, 0.12, h));
    gl_FragColor = vec4(c, 1.0);
  }
`;

export function Sky() {
  const theme = useCityStore((s) => s.theme);
  const p = palettes[theme];
  const uniforms = useMemo(
    () => ({
      top: { value: new Color(p.skyTop) },
      mid: { value: new Color(p.skyMid) },
      bottom: { value: new Color(p.skyBottom) },
    }),
    [p],
  );
  return (
    <>
      <mesh scale={420} renderOrder={-1}>
        <sphereGeometry args={[1, 32, 16]} />
        <shaderMaterial
          key={theme}
          side={BackSide}
          depthWrite={false}
          fog={false}
          uniforms={uniforms}
          vertexShader={skyVertex}
          fragmentShader={skyFragment}
        />
      </mesh>
      <mesh position={p.sunPosition}>
        <sphereGeometry args={[p.night ? 9 : 7, 24, 12]} />
        <meshBasicMaterial color={p.sun} fog={false} toneMapped={false} />
      </mesh>
      {p.night ? <Stars radius={260} depth={60} count={1500} factor={6} saturation={0} fade speed={0.4} /> : null}
      <fog attach="fog" args={[p.fog, 110, 330]} />
    </>
  );
}

export function Lights() {
  const theme = useCityStore((s) => s.theme);
  const p = palettes[theme];
  return (
    <>
      <hemisphereLight args={[p.hemiSky, p.hemiGround, p.hemiIntensity]} />
      <directionalLight position={[30, 45, 40]} intensity={p.keyIntensity} color={p.keyLight} />
      <directionalLight position={[p.sunPosition[0], 30, p.sunPosition[2]]} intensity={p.night ? 0.7 : 0.4} color={p.sun} />
    </>
  );
}

const WAVE_SIZE = 150;
const WAVE_SEGMENTS = 60;

/** A large flat sea, with a gently moving low-poly patch around the island. */
export function Sea() {
  const theme = useCityStore((s) => s.theme);
  const p = palettes[theme];
  const waves = useRef<Mesh>(null);
  const geometry = useMemo(() => {
    const g = new PlaneGeometry(WAVE_SIZE, WAVE_SIZE, WAVE_SEGMENTS, WAVE_SEGMENTS);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const base = useMemo(() => Float32Array.from(geometry.attributes.position.array), [geometry]);
  const frame = useRef(0);

  useFrame(({ clock }) => {
    const mesh = waves.current;
    if (!mesh) return;
    // Updating every other frame is plenty for slow swells.
    frame.current = (frame.current + 1) % 2;
    if (frame.current) return;
    const pos = mesh.geometry.attributes.position;
    const t = clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      const z = base[i * 3 + 2];
      pos.setY(i, Math.sin(x * 0.35 + t * 0.9) * 0.12 + Math.cos(z * 0.3 + t * 0.7) * 0.12);
    }
    pos.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  });

  return (
    <group position={[0, -0.95, 0]}>
      <mesh ref={waves} geometry={geometry}>
        <meshStandardMaterial color={p.sea} flatShading roughness={0.35} metalness={0.1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.25, 0]}>
        <planeGeometry args={[900, 900]} />
        <meshStandardMaterial color={p.seaFar} roughness={0.8} />
      </mesh>
    </group>
  );
}
