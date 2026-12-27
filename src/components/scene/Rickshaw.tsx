"use client";

import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { Group } from "three";
import { makePolyline, routeBetween, samplePolyline, stops, type Polyline } from "@/lib/world";
import { useCityStore } from "@/store/useCityStore";
import { Baked } from "./Baked";
import { rickshawBody, rickshawWheel, wheels } from "./build/rickshaw";
import { Halos } from "./Halos";
import { bake, type Halo } from "./kit";
import { setRickshaw } from "./surfaces";

/** Live rickshaw position, read by the camera rig every frame. */
export const rickshawLive = { x: stops.start.position[0], z: stops.start.position[1], driving: false };

const SPEED = 9; // world units per second
const SCALE = 0.9;
const ROAD = 0.022; // height of the road surface
const ease = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

function shortestAngle(from: number, to: number) {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

const headlight: Halo[] = [{ position: [0, 0.76, 1.2], size: 1.5, color: "#ffeec4" }];

export function Rickshaw() {
  const destination = useCityStore((s) => s.destination);
  const currentStop = useCityStore((s) => s.currentStop);
  const arrive = useCityStore((s) => s.arrive);

  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const turning = useRef<Group[]>([]);
  const heading = useRef(0);
  const drive = useRef<{ line: Polyline; t: number; duration: number } | null>(null);

  const bodyParts = useMemo(() => bake((k) => rickshawBody(k, { body: "#2f9e44", canopy: "#25272d", driver: true })), []);
  const wheelParts = useMemo(() => wheels.map(({ r }) => bake((k) => rickshawWheel(k, r))), []);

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
    let steer = 0;
    if (d) {
      d.t = Math.min(d.duration, d.t + Math.min(dt, 0.05));
      const u = ease(d.t / d.duration);
      const s = samplePolyline(d.line, u * d.line.total);
      const prevX = g.position.x;
      const prevZ = g.position.z;
      g.position.set(s.point[0], ROAD, s.point[1]);
      speed = Math.hypot(g.position.x - prevX, g.position.z - prevZ) / Math.max(dt, 1e-3);
      const turn = shortestAngle(heading.current, s.heading);
      heading.current += turn * Math.min(1, dt * 10);
      steer = Math.max(-0.55, Math.min(0.55, turn));
      if (d.t >= d.duration) {
        drive.current = null;
        rickshawLive.driving = false;
        arrive();
      }
    } else {
      const p = stops[currentStop].position;
      g.position.set(p[0], ROAD, p[1]);
    }
    g.rotation.y = heading.current;
    rickshawLive.x = g.position.x;
    rickshawLive.z = g.position.z;
    setRickshaw(g.position.x, g.position.z, heading.current);

    // The body rocks on its springs and trembles with the engine; the wheels stay on the road.
    const t = clock.elapsedTime;
    if (body.current) {
      body.current.position.y = speed > 0.1 ? 0.012 + Math.abs(Math.sin(t * 14)) * 0.03 : Math.sin(t * 31) * 0.0022;
      body.current.rotation.z = speed > 0.1 ? Math.sin(t * 9) * 0.015 - steer * 0.05 : 0;
    }
    turning.current.forEach((wheel, i) => {
      wheel.rotation.x += (speed * dt) / (wheels[i].r * SCALE);
      if (i === 0) wheel.rotation.y = steer;
    });
  });

  return (
    <>
      <group ref={root} position={[stops.start.position[0], ROAD, stops.start.position[1]]} scale={SCALE}>
        <group ref={body}>
          <Baked parts={bodyParts} shadow={false} />
          <Halos halos={headlight} />
        </group>
        {wheels.map(({ hub: [x, z, y] }, i) => (
          <group
            key={i}
            position={[x, y, z]}
            rotation-order="YXZ"
            ref={(g) => {
              if (g) turning.current[i] = g;
            }}
          >
            <Baked parts={wheelParts[i]} shadow={false} />
          </group>
        ))}
      </group>
      {routePoints ? (
        <Line points={routePoints} color="#ffd166" lineWidth={3} dashed dashSize={0.7} gapSize={0.55} />
      ) : null}
    </>
  );
}
