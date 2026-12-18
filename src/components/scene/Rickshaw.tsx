"use client";

import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Group } from "three";
import { makePolyline, routeBetween, samplePolyline, stops, type Polyline } from "@/lib/world";
import { useCityStore } from "@/store/useCityStore";
import { flatMaterial, unitBox } from "./primitives";

/** Live rickshaw position, read by the camera rig every frame. */
export const rickshawLive = { x: stops.start.position[0], z: stops.start.position[1], driving: false };

const SPEED = 9; // world units per second
const ease = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

function shortestAngle(from: number, to: number) {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** Low-poly auto-rickshaw. The model faces +z. */
function RickshawModel({ wheels }: { wheels: React.RefObject<Group[]> }) {
  const green = flatMaterial("#2f9e44");
  const black = flatMaterial("#1f1f24");
  const tyre = flatMaterial("#111318");
  return (
    <group>
      {/* Body */}
      <mesh position={[0, 0.65, -0.15]} scale={[1.1, 0.7, 2.1]} geometry={unitBox} material={green} />
      <mesh position={[0, 0.82, -0.15]} scale={[1.14, 0.14, 2.14]} geometry={unitBox} material={flatMaterial("#ffd166")} />
      <mesh position={[0, 0.6, 1.05]} scale={[0.6, 0.6, 0.6]} geometry={unitBox} material={green} />
      {/* Windshield and canopy */}
      <mesh position={[0, 1.35, 0.55]} scale={[0.95, 0.75, 0.06]} geometry={unitBox}>
        <meshStandardMaterial color="#9ad1d4" transparent opacity={0.75} flatShading />
      </mesh>
      <mesh position={[0, 1.85, -0.25]} scale={[1.2, 0.2, 1.9]} geometry={unitBox} material={black} />
      <mesh position={[0, 1.96, -0.55]} scale={[1.0, 0.02, 0.25]} geometry={unitBox} material={flatMaterial("#e63946")} />
      <mesh position={[0, 1.96, -0.2]} scale={[1.0, 0.02, 0.25]} geometry={unitBox} material={flatMaterial("#2a9d8f")} />
      <mesh position={[0, 1.96, 0.15]} scale={[1.0, 0.02, 0.25]} geometry={unitBox} material={flatMaterial("#e9c46a")} />
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x, 1.35, -1.05]} scale={[0.08, 0.9, 0.08]} geometry={unitBox} material={black} />
      ))}
      {/* Seat */}
      <mesh position={[0, 1.05, -0.75]} scale={[0.95, 0.3, 0.45]} geometry={unitBox} material={flatMaterial("#7a2a22")} />
      {/* Headlight */}
      <mesh position={[0, 0.75, 1.36]}>
        <sphereGeometry args={[0.1, 8, 6]} />
        <meshBasicMaterial color="#fff6c8" toneMapped={false} />
      </mesh>
      {/* Wheels: one at the front, two at the back */}
      {(
        [
          [0, 0.22, 1.05],
          [-0.6, 0.25, -0.75],
          [0.6, 0.25, -0.75],
        ] as const
      ).map((p, i) => (
        <group
          key={i}
          position={p}
          ref={(g) => {
            if (g && wheels.current) wheels.current[i] = g;
          }}
        >
          <mesh rotation-z={Math.PI / 2} material={tyre}>
            <cylinderGeometry args={[i === 0 ? 0.22 : 0.25, i === 0 ? 0.22 : 0.25, 0.18, 8]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Rickshaw() {
  const destination = useCityStore((s) => s.destination);
  const currentStop = useCityStore((s) => s.currentStop);
  const arrive = useCityStore((s) => s.arrive);

  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const wheels = useRef<Group[]>([]);
  const heading = useRef(0);
  const drive = useRef<{ line: Polyline; t: number; duration: number } | null>(null);

  const route = useMemo(
    () => (destination ? routeBetween(stops[currentStop].position, stops[destination].position) : null),
    [destination, currentStop],
  );
  const routePoints = useMemo(
    () => (route ? route.map(([x, z]) => [x, 0.08, z] as [number, number, number]) : null),
    [route],
  );

  useEffect(() => {
    if (!route) return;
    const line = makePolyline(route);
    drive.current = { line, t: 0, duration: Math.min(7, Math.max(1.4, line.total / SPEED)) };
    rickshawLive.driving = true;
  }, [route]);

  useFrame(({ clock }, dt) => {
    const g = root.current;
    if (!g) return;
    const d = drive.current;
    let speed = 0;
    if (d) {
      d.t = Math.min(d.duration, d.t + Math.min(dt, 0.05));
      const u = ease(d.t / d.duration);
      const s = samplePolyline(d.line, u * d.line.total);
      const prevX = g.position.x;
      const prevZ = g.position.z;
      g.position.set(s.point[0], 0, s.point[1]);
      speed = Math.hypot(g.position.x - prevX, g.position.z - prevZ) / Math.max(dt, 1e-3);
      heading.current += shortestAngle(heading.current, s.heading) * Math.min(1, dt * 10);
      if (d.t >= d.duration) {
        drive.current = null;
        rickshawLive.driving = false;
        arrive();
      }
    } else {
      const p = stops[currentStop].position;
      g.position.set(p[0], 0, p[1]);
    }
    g.rotation.y = heading.current;
    rickshawLive.x = g.position.x;
    rickshawLive.z = g.position.z;

    const t = clock.elapsedTime;
    if (body.current) {
      body.current.position.y = speed > 0.1 ? 0.06 + Math.abs(Math.sin(t * 14)) * 0.05 : 0.03 + Math.sin(t * 3) * 0.015;
      body.current.rotation.z = speed > 0.1 ? Math.sin(t * 9) * 0.015 : 0;
    }
    for (const w of wheels.current) if (w) w.rotation.x += speed * dt * 4;
  });

  return (
    <>
      <group ref={root} position={[stops.start.position[0], 0, stops.start.position[1]]}>
        <group ref={body} scale={0.9}>
          <RickshawModel wheels={wheels} />
        </group>
      </group>
      {routePoints ? (
        <Line points={routePoints} color="#ffd166" lineWidth={3} dashed dashSize={0.7} gapSize={0.55} />
      ) : null}
    </>
  );
}

