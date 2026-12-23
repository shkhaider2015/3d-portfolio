"use client";

import { Stars } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { BackSide, BufferAttribute, BufferGeometry, Color, Mesh, PlaneGeometry } from "three";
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
        <sphereGeometry args={[p.night ? 20 : 7, 24, 12]} />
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
  // Only the light's direction matters. Pull a far-off sun in so the light keeps its angle.
  const [sx, , sz] = p.sunPosition;
  const k = Math.min(1, 165 / Math.hypot(sx, sz));
  return (
    <>
      <hemisphereLight args={[p.hemiSky, p.hemiGround, p.hemiIntensity]} />
      <directionalLight position={[30, 45, 40]} intensity={p.keyIntensity} color={p.keyLight} />
      <directionalLight position={[sx * k, 30, sz * k]} intensity={p.night ? 0.7 : 0.4} color={p.sun} />
    </>
  );
}

const WAVE_SIZE = 150;
const WAVE_SEGMENTS = 60;
/** The sea keeps its own colour out to here, then blends to the far coast's colour by FADE_END. */
const FADE_START = 60;
const FADE_END = 165;

/** Colours each vertex by its distance from the island, so the sea fades into the far coast. */
function paintSea(g: BufferGeometry, near: Color, far: Color) {
  const pos = g.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new Color();
  for (let i = 0; i < pos.count; i++) {
    const r = Math.hypot(pos.getX(i), pos.getZ(i));
    const t = Math.min(1, Math.max(0, (r - FADE_START) / (FADE_END - FADE_START)));
    c.lerpColors(near, far, t * t * (3 - 2 * t)).toArray(colors, i * 3);
  }
  g.setAttribute("color", new BufferAttribute(colors, 3));
}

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
  const farGeometry = useMemo(() => new PlaneGeometry(900, 900, 90, 90).rotateX(-Math.PI / 2), []);

  useLayoutEffect(() => {
    const near = new Color(p.sea);
    const far = new Color(p.farLand);
    paintSea(geometry, near, far);
    paintSea(farGeometry, near, far);
  }, [geometry, farGeometry, p]);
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
        <meshStandardMaterial vertexColors flatShading roughness={0.35} metalness={0.1} />
      </mesh>
      {/* Same material as the waves, so the patch's edge doesn't show. */}
      <mesh geometry={farGeometry} position={[0, -0.25, 0]}>
        <meshStandardMaterial vertexColors roughness={0.35} metalness={0.1} />
      </mesh>
    </group>
  );
}
