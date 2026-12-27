"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group, LineSegments } from "three";
import { toWorld } from "@/lib/world";
import { Baked } from "./Baked";
import { kiteFlyer } from "./build/beach";
import { sandHeight } from "./build/ground";
import { bake, type At, type Kit } from "./kit";

/* Things that move on their own: gulls circling over the shore and a paper kite. */

/* ---------------- Gulls ---------------- */

/** Flying south, its middle at the origin. */
function gullBody(k: Kit) {
  const white = "#f4f3ef";
  k.ball("fabric", white, [0, 0, 0], [0.095, 0.27, 0.085], 10);
  k.ball("fabric", white, [0, 0.26, 0.03], [0.062, 0.09, 0.06], 8);
  k.rod("fabric", "#e8a33a", [0, 0.33, 0.022], "y", 0.02, 0.09, { top: 0.004, sides: 5 });
  k.sheet("fabric", white, (u, v) => [(u - 0.5) * (0.22 - 0.14 * v), -0.44 + v * 0.26, 0.01], 4, 2);
}

/** The wing on the east (1) or west (-1) side, hinged at the origin. */
function gullWing(k: Kit, side: 1 | -1) {
  k.sheet(
    "fabric",
    (u) => {
      const out = side > 0 ? u : 1 - u;
      return out > 0.84 ? "#2b2e33" : "#b7bec6";
    },
    (u, v): At => {
      const out = side > 0 ? u : 1 - u;
      const front = 0.1 + 0.13 * Math.sin(Math.min(1, out * 1.6) * Math.PI * 0.5) - 0.34 * Math.max(0, out - 0.45) ** 1.3;
      const back = -0.1 + 0.06 * out - 0.1 * out ** 4;
      return [side * out * 0.82, back + (front - back) * v, 0.12 * Math.sin(out * Math.PI * 0.75) - 0.05 * out];
    },
    12,
    3,
  );
}

function Gull({ radius, height, speed, phase }: { radius: number; height: number; speed: number; phase: number }) {
  const ref = useRef<Group>(null);
  const east = useRef<Group>(null);
  const west = useRef<Group>(null);
  const [body, eastWing, westWing] = useMemo(() => [bake(gullBody), bake((k) => gullWing(k, 1)), bake((k) => gullWing(k, -1))], []);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g || !east.current || !west.current) return;
    const now = clock.elapsedTime;
    const t = now * speed + phase;
    g.position.set(Math.cos(t) * radius - 4, height + Math.sin(t * 2) * 0.6, Math.sin(t) * radius + 10);
    g.rotation.set(0, -t, 0.2);
    // A few beats, then a long glide.
    const beating = Math.min(1, Math.max(0, Math.sin(now * 0.6 + phase * 3) * 2.2));
    const lift = 0.16 + Math.sin(now * 8 + phase) * 0.55 * beating;
    east.current.rotation.z = lift;
    west.current.rotation.z = -lift;
  });
  return (
    <group ref={ref} rotation-order="YXZ">
      <Baked parts={body} shadow={false} />
      <group ref={east}>
        <Baked parts={eastWing} shadow={false} />
      </group>
      <group ref={west}>
        <Baked parts={westWing} shadow={false} />
      </group>
    </group>
  );
}

/* ---------------- Kite ---------------- */

/** A paper fighter kite: a bowed diamond in two colours on bamboo sticks, facing south. */
function kiteModel(k: Kit) {
  const WIDEST = 0.42;
  const paper = (u: number, v: number): At => {
    const x = (u * 2 - 1) * 0.72 * (v < WIDEST ? v / WIDEST : (1 - v) / (1 - WIDEST));
    return [x, -0.3 * x * x, 0.62 - v * 1.3];
  };
  const panel = (color: string, u0: number, v0: number, v1: number) => k.sheet("fabric", color, (u, v) => paper(u0 + u * 0.5, v0 + v * (v1 - v0)), 5, 6);
  panel("#e63946", 0, 0, WIDEST);
  panel("#f6c445", 0.5, 0, WIDEST);
  panel("#f6c445", 0, WIDEST, 1);
  panel("#e63946", 0.5, WIDEST, 1);
  k.tube("wood", "#c59a63", [paper(0.5, 0), paper(0.5, 1)], 0.012, 4);
  k.tube("wood", "#c59a63", Array.from({ length: 9 }, (_, i) => paper(i / 8, WIDEST)), 0.01, 4);
  // Fin and streamers
  k.sheet("fabric", "#2a9d8f", (u, v) => [(u - 0.5) * 0.42 * v, 0, -0.62 - v * 0.24], 2, 2);
  for (const x of [-0.14, 0.14]) k.sheet("fabric", x < 0 ? "#f4f0e4" : "#e63946", (u, v) => [x + (u - 0.5) * 0.05 + Math.sin(v * 9 + x * 20) * 0.05, Math.cos(v * 7) * 0.04, -0.84 - v * 0.8], 1, 12);
}

const PIECES = 20;

function Kite() {
  const ref = useRef<Group>(null);
  const string = useRef<LineSegments>(null);
  const parts = useMemo(() => bake(kiteModel), []);
  const points = useMemo(() => new Float32Array(PIECES * 2 * 3), []);
  // The flyer's raised hand.
  const { gx, gy, turn } = kiteFlyer;
  const [x, z] = toWorld(gx, gy);
  const hand = [x + Math.cos(turn) * 0.2, sandHeight(gx, gy) + 1.2, z - Math.sin(turn) * 0.2] as const;

  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g || !string.current) return;
    const t = clock.elapsedTime;
    g.position.set(hand[0] + 3 + Math.sin(t * 0.6) * 0.9, 7.4 + Math.sin(t * 0.9) * 0.45, hand[2] - 4 + Math.cos(t * 0.5) * 0.6);
    // It leans on the wind, facing a point above the flyer.
    g.lookAt(hand[0], hand[1] + 3.2, hand[2]);
    g.rotateZ(Math.sin(t * 1.3) * 0.2);
    // The string sags between the hand and the kite.
    const line = string.current.geometry.attributes.position;
    for (let i = 0; i < PIECES * 2; i++) {
      const s = Math.ceil(i / 2) / PIECES;
      line.setXYZ(i, hand[0] + (g.position.x - hand[0]) * s, hand[1] + (g.position.y - hand[1]) * s - 1.6 * s * (1 - s), hand[2] + (g.position.z - hand[2]) * s);
    }
    line.needsUpdate = true;
  });
  return (
    <>
      <group ref={ref}>
        <Baked parts={parts} shadow={false} />
      </group>
      <lineSegments ref={string} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[points, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#f5efe6" transparent opacity={0.55} />
      </lineSegments>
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
