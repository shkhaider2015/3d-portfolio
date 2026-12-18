"use client";

import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { DoubleSide, Group, Mesh } from "three";
import { toWorld } from "@/lib/world";
import { flatMaterial, unitBox } from "./primitives";

function Gull({ radius, height, speed, phase }: { radius: number; height: number; speed: number; phase: number }) {
  const ref = useRef<Group>(null);
  const left = useRef<Mesh>(null);
  const right = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.elapsedTime * speed + phase;
    g.position.set(Math.cos(t) * radius - 4, height + Math.sin(t * 2) * 0.6, Math.sin(t) * radius + 10);
    g.rotation.y = -t;
    const flap = Math.sin(clock.elapsedTime * 7 + phase) * 0.45;
    if (left.current) left.current.rotation.z = 0.25 + flap;
    if (right.current) right.current.rotation.z = -0.25 - flap;
  });
  const white = flatMaterial("#f5efe6");
  return (
    <group ref={ref}>
      <mesh ref={left} position={[-0.35, 0, 0]} scale={[0.7, 0.04, 0.22]} geometry={unitBox} material={white} />
      <mesh ref={right} position={[0.35, 0, 0]} scale={[0.7, 0.04, 0.22]} geometry={unitBox} material={white} />
    </group>
  );
}

function Kite() {
  const ref = useRef<Group>(null);
  const [ax, az] = toWorld(6, 34.5);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.elapsedTime;
    g.position.set(ax - 3 + Math.sin(t * 0.6) * 1.2, 11 + Math.sin(t * 0.9) * 0.6, az + 6 + Math.cos(t * 0.5) * 0.8);
    g.rotation.z = Math.sin(t * 1.3) * 0.25;
  });
  return (
    <>
      <group ref={ref}>
        <mesh rotation-z={Math.PI / 4}>
          <planeGeometry args={[1.3, 1.3]} />
          <meshStandardMaterial color="#e63946" side={DoubleSide} flatShading />
        </mesh>
        <mesh position={[0, -1.1, 0.01]} rotation-z={0.3} scale={[0.08, 1.2, 0.02]} geometry={unitBox} material={flatMaterial("#ffd166")} />
      </group>
      <Line
        points={[
          [ax, 1, az],
          [ax - 3, 11, az + 6],
        ]}
        color="#f5efe6"
        lineWidth={0.8}
        transparent
        opacity={0.6}
      />
    </>
  );
}

export function Ambient() {
  return (
    <>
      <Gull radius={14} height={13} speed={0.18} phase={0} />
      <Gull radius={10} height={11} speed={0.24} phase={2.1} />
      <Gull radius={18} height={15} speed={0.14} phase={4.2} />
      <Kite />
    </>
  );
}
