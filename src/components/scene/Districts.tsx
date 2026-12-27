"use client";

import { useCursor } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState, type ReactNode } from "react";
import type { Group, Mesh } from "three";
import type { SectionId } from "@/data/types";
import { blockCenter, campusHall, chaiStall, clockTower, officeTowers, postOffice, projectBuildings, stalls, toWorld, workshops, type BlockSpec, type LogoSign } from "@/lib/world";
import { useCityStore } from "@/store/useCityStore";
import { Baked, Hit } from "./Baked";
import { umbrellas } from "./build/beach";
import { DIAL_Z, entranceSign, flagPole } from "./build/campus";
import { wasDrag } from "./Ground";
import { arc, bake, type At, type Kit } from "./kit";
import { palettes } from "./palette";
import { printRect } from "./prints";
import { SignPanel, TowerSignage, logoGlowTexture, logoTexture } from "./Signs";
import { surfaceMaterial } from "./surfaces";

/*
 * What you can click, and the few parts of each district that move, light up or carry a logo.
 * Everything else is baked scenery from `build/`, which ignores the pointer.
 */

/** Objects that send the rickshaw to a section when clicked. */
function Zone({ id, children }: { id: SectionId; children: ReactNode }) {
  const goTo = useCityStore((s) => s.goTo);
  const [hover, setHover] = useState(false);
  useCursor(hover);
  return (
    <group
      onClick={(e) => {
        if (wasDrag(e)) return;
        e.stopPropagation();
        goTo(id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
      }}
      onPointerOut={() => setHover(false)}
    >
      {children}
    </group>
  );
}

/** Catches the pointer for a whole building, up to its parapet. */
const HitBuilding = ({ b: { gx, gy, w, d, h } }: { b: Pick<BlockSpec, "gx" | "gy" | "w" | "d" | "h"> }) => <Hit at={[gx, gy, 0]} size={[w, d, h + 0.35]} />;

/* ---------------- Business district (Experience) ---------------- */

export function Offices() {
  return (
    <Zone id="experience">
      {officeTowers.map((t) => (
        <group key={t.id}>
          <HitBuilding b={t} />
          {t.sign ? <TowerSignage tower={t} sign={t.sign} name={t.label} /> : null}
        </group>
      ))}
    </Zone>
  );
}

/* ---------------- Project district (Work) ---------------- */

/** A message and its reply, as two inflated speech bubbles facing south. */
function speechBubbles(k: Kit) {
  const bubble = (color: string, at: At, w: number, h: number, tail: 1 | -1) => {
    const r = h * 0.36;
    const corner = (x: number, y: number, from: number) => arc(x, y, r, from, from + Math.PI / 2, 6);
    const t = tail * (w / 2 - r - 0.08);
    const outline = [
      ...corner(w / 2 - r, r - h / 2, -Math.PI / 2),
      ...corner(w / 2 - r, h / 2 - r, 0),
      ...corner(r - w / 2, h / 2 - r, Math.PI / 2),
      ...corner(r - w / 2, r - h / 2, Math.PI),
    ];
    k.cutout("paint", color, at, [...outline, [t - 0.13, -h / 2], [t + tail * 0.2, -h / 2 - 0.27], [t + 0.13, -h / 2]], 0.3, { bevel: 0.07 });
  };
  bubble("#f7f2ea", [-0.18, -0.2, 0.62], 1.6, 0.92, -1);
  for (const x of [-0.4, 0, 0.4]) k.ball("paint", "#e76f9a", [x - 0.18, 0.1, 0.62], [0.11, 0.05, 0.11], 12);
  bubble("#e23e7c", [0.42, 0.06, 0], 1.12, 0.62, 1);
  for (const [z, w] of [[0.1, 0.7], [-0.1, 0.46]]) k.box("paint", "#f7f2ea", [0.42 - 0.36, 0.35, z - 0.035], [w, 0.03, 0.07], 0.01);
}

/** Ropes one unit long from the roof up to the bubbles; stretched to length as those bob. */
function tethers(k: Kit) {
  for (const [x0, x1, y0] of [[-1.15, -0.62, 0.5], [-0.75, -0.5, -0.6], [0.95, 0.62, 0.4]]) k.tube("fabric", "#d9cba8", [[x0, y0, 0], [x1, -0.05, 1]], 0.014, 4);
}

/** The chat app's balloon, moored to its roof. */
function ChatBalloon({ b }: { b: BlockSpec }) {
  const balloon = useRef<Group>(null);
  const ropes = useRef<Group>(null);
  const parts = useMemo(() => ({ bubbles: bake(speechBubbles), ropes: bake(tethers) }), []);
  const [x, , z] = blockCenter(b);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const up = 1.0 + Math.sin(t * 1.3) * 0.07;
    if (balloon.current) {
      balloon.current.position.y = up;
      balloon.current.rotation.z = Math.sin(t * 0.9) * 0.03;
    }
    if (ropes.current) ropes.current.scale.y = up - 0.25;
  });
  return (
    <group position={[x, b.h, z]} rotation-y={Math.PI / 4}>
      <group ref={balloon}>
        <Baked parts={parts.bubbles} shadow={false} />
      </group>
      <group ref={ropes}>
        <Baked parts={parts.ropes} shadow={false} />
      </group>
    </group>
  );
}

function ProjectBuilding({ id }: { id: string }) {
  const b = projectBuildings[id];
  const goTo = useCityStore((s) => s.goTo);
  const setHovered = useCityStore((s) => s.setHovered);
  const hovered = useCityStore((s) => s.hovered === id);
  useCursor(hovered);
  return (
    <group
      onClick={(e) => {
        if (wasDrag(e)) return;
        e.stopPropagation();
        goTo("work", id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(id);
      }}
      onPointerOut={() => setHovered(null)}
    >
      <HitBuilding b={b} />
      {id === "minglee" ? (
        <>
          <ChatBalloon b={b} />
          <Hit at={[b.gx + 1.3, b.gy + 0.8, b.h + 0.6]} size={[1.6, 1.6, 1.5]} />
        </>
      ) : null}
    </group>
  );
}

export function ProjectDistrict() {
  return (
    <Zone id="work">
      {Object.keys(projectBuildings).map((id) => (
        <ProjectBuilding key={id} id={id} />
      ))}
    </Zone>
  );
}

/* ---------------- Bazaar (Skills) ---------------- */

export function Bazaar() {
  return (
    <Zone id="skills">
      {stalls.map((s) => (
        <Hit key={`${s.gx}-${s.gy}`} at={[s.gx - 0.2, s.gy - 0.2, 0]} size={[s.w + 0.4, s.d + 1, 2.5]} />
      ))}
    </Zone>
  );
}

/* ---------------- Campus (Education) ---------------- */

const indusSign: LogoSign = { logo: "/images/logos/indus-university.png", background: "#fbf7ef", ink: "#80051e" };

/**
 * The university roundel on the clock tower's south face. The maroon is lit like the rest of
 * the tower; at night only the white lettering and mark glow, as if lit from behind, with a
 * little light bleeding past their edges.
 */
function LitRoundel() {
  const night = useCityStore((s) => palettes[s.theme].night);
  const face = useMemo(() => logoTexture(indusSign.logo, "#80051e"), []);
  const glow = useMemo(() => logoGlowTexture(indusSign.logo), []);
  const [x, z] = toWorld(clockTower.gx + clockTower.w / 2, clockTower.gy + clockTower.d);
  return (
    <mesh position={[x, DIAL_Z, z + 0.085]} receiveShadow>
      <circleGeometry args={[0.5, 48]} />
      <meshStandardMaterial map={face} emissiveMap={glow} emissive="#ffffff" emissiveIntensity={night ? 1.6 : 0} roughness={0.7} />
    </mesh>
  );
}

/** The printed face of the entrance sign. The wall it hangs on is part of the scenery. */
function EntranceSign() {
  const { gx, gy, turn, w, h, d, base } = entranceSign;
  const [x, z] = toWorld(gx, gy);
  const inset = 0.12;
  return (
    <group position={[x, 0, z]} rotation-y={turn}>
      <SignPanel sign={indusSign} name="Indus University" width={w - 2 * inset} height={h - 2 * inset} position={[0, base + h / 2, d / 2 + 0.028]} />
    </group>
  );
}

const FLAG = [1.26, 0.84] as const;

/** The flag's cloth, hoisted along the vertical through the origin and printed on both sides. */
function flagCloth(k: Kit) {
  const [u0, v0, u1, v1] = printRect("flag");
  const cloth = (u: number, v: number): At => [u * FLAG[0], 0, -v * FLAG[1] - 0.09 * u * u];
  k.sheet("print", "#ffffff", cloth, 18, 5, { uv: [u0, v0, u1, v1] });
  k.sheet("print", "#ffffff", (u, v) => cloth(1 - u, v), 18, 5, { uv: [u1, v0, u0, v1] });
}

/** The flag on the lawn, streaming north-east in the sea breeze. */
function Flag() {
  const ref = useRef<Mesh>(null);
  const [{ geometry }] = useMemo(() => bake(flagCloth), []);
  const [x, z] = toWorld(flagPole.gx, flagPole.gy);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const { geometry: cloth } = ref.current;
    const { position } = cloth.attributes;
    const t = clock.elapsedTime;
    for (let i = 0; i < position.count; i++) {
      const out = position.getX(i);
      position.setZ(i, Math.sin(out * 5.2 - t * 5 + position.getY(i) * 1.4) * 0.1 * Math.min(1, out * 1.3));
    }
    position.needsUpdate = true;
    cloth.computeVertexNormals();
  });
  return <mesh ref={ref} position={[x, flagPole.h - 0.08, z]} rotation-y={Math.PI / 4} geometry={geometry} material={surfaceMaterial("print")} />;
}

export function Campus() {
  return (
    <Zone id="education">
      <HitBuilding b={{ ...campusHall, h: campusHall.h + 1 }} />
      <Hit at={[campusHall.gx + 1.7, campusHall.gy + campusHall.d, 0]} size={[3, 1.3, 3.2]} />
      <HitBuilding b={{ ...clockTower, h: clockTower.h + 1.5 }} />
      <Hit at={[entranceSign.gx - 1, entranceSign.gy - 1, 0]} size={[2, 2, 2.3]} />
      <LitRoundel />
      <EntranceSign />
      <Flag />
    </Zone>
  );
}

/* ---------------- Workshop row (Services) ---------------- */

export function Workshops() {
  return (
    <Zone id="services">
      {workshops.map((w) => (
        <Hit key={w.gy} at={[w.gx, w.gy, 0]} size={[w.w + 0.9, w.d, w.h + 0.6]} />
      ))}
    </Zone>
  );
}

/* ---------------- Post office (Contact) ---------------- */

export function PostOffice() {
  return (
    <Zone id="contact">
      <HitBuilding b={{ ...postOffice, h: postOffice.h + 0.8 }} />
      {/* Phone booth, parcels and pillar box, mail van */}
      <Hit at={[23.6, 33.2, 0]} size={[1.2, 1.2, 2.5]} />
      <Hit at={[30.1, 34.7, 0]} size={[2.8, 1, 1.3]} />
      <Hit at={[33.7, 31.5, 0]} size={[1.3, 2.8, 1.5]} />
    </Zone>
  );
}

/* ---------------- Sea View beach (About) ---------------- */

export function Beach() {
  return (
    <Zone id="about">
      <Hit at={[chaiStall.gx - 0.2, chaiStall.gy - 0.2, 0]} size={[chaiStall.w + 0.4, chaiStall.d + 1, 2.2]} />
      {umbrellas.map(([gx, gy]) => (
        <Hit key={gx} at={[gx - 1.1, gy - 1.1, 0]} size={[2.2, 2.4, 2.1]} />
      ))}
      {/* Camel, sandcastle, fishing boat */}
      <Hit at={[13, 33.3, 0]} size={[2.7, 1.2, 2.5]} />
      <Hit at={[6.1, 34.3, 0]} size={[1.5, 1.5, 1.2]} />
      <Hit at={[19.4, 34.5, 0]} size={[3, 1.4, 1.5]} />
    </Zone>
  );
}
