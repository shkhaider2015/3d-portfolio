"use client";

import { useCursor } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { AdditiveBlending, CanvasTexture, Group, type Texture } from "three";
import type { SectionId } from "@/data/types";
import { blockCenter, campusHall, officeTowers, postOffice, projectBuildings, toWorld, type LogoSign } from "@/lib/world";
import { useCityStore } from "@/store/useCityStore";
import { wasDrag } from "./Ground";
import { palettes, truckArt } from "./palette";
import { Block, Parapet, Plinth, Tree, WaterTank, flatMaterial, specProps, unitBox } from "./primitives";
import { SignPanel, TowerSignage, logoGlowTexture, logoTexture } from "./Signs";

/** A group of meshes that sends the rickshaw to a section when clicked. */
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

/* ---------------- Business district (Experience) ---------------- */

export function Offices() {
  return (
    <Zone id="experience">
      {officeTowers.map((t) => (
        <group key={t.id}>
          <Block {...specProps(t)} />
          <Plinth b={t} />
          <Parapet b={t} />
          {t.sign ? <TowerSignage tower={t} sign={t.sign} name={t.label} /> : null}
        </group>
      ))}
      {/* Rooftop water tanks */}
      <WaterTank gx={2.2} gy={2.2} z0={15} />
      <WaterTank gx={2.2} gy={3.0} z0={15} color="#3d6fb5" />
      <WaterTank gx={10.6} gy={4.2} z0={11} />
      <WaterTank gx={4.2} gy={10.6} z0={8} color="#3d6fb5" />
      <WaterTank gx={10.7} gy={10.7} z0={6} />
      <WaterTank gx={13.4} gy={4.6} z0={4} />
      {/* Antenna and rooftop units */}
      <Block gx={3.35} gy={3.35} w={0.3} d={0.3} h={2.5} z0={15} color="#d0d4e0" />
      <Block gx={8.6} gy={2.1} w={1.2} d={1} h={0.6} z0={11} color="#4c566e" />
      <Block gx={2.2} gy={8.7} w={1} d={1.2} h={0.5} z0={8} color="#6e6253" />
      <Block gx={8.5} gy={8.4} w={2.5} d={0.3} h={0.9} z0={6} color="#e63946" />
      <Tree gx={6} gy={12.6} />
      <Tree gx={13.2} gy={12.4} />
      <Tree gx={13.6} gy={1.2} />
    </Zone>
  );
}

/* ---------------- Project district (Work) ---------------- */

function ProjectFeature({ id }: { id: string }) {
  const b = projectBuildings[id];
  const top = b.h;
  switch (id) {
    case "sky-electric":
      // Solar panels on the roof.
      return (
        <>
          {[0, 1].flatMap((i) =>
            [0, 1].map((j) => {
              const [x, z] = toWorld(b.gx + 1.1 + i * 2, b.gy + 0.8 + j * 1.3);
              return (
                <mesh key={`${i}${j}`} position={[x, top + 0.25, z]} rotation-x={-0.45} scale={[1.6, 0.08, 1]} geometry={unitBox} material={flatMaterial("#24407a")} />
              );
            }),
          )}
        </>
      );
    case "runofshow": {
      // Theatre marquee and doors on the street side.
      const [x, z] = toWorld(b.gx + b.w / 2, b.gy + b.d);
      return (
        <>
          <mesh position={[x, 3.3, z + 0.12]} scale={[3.6, 0.7, 0.2]} geometry={unitBox}>
            <meshStandardMaterial color="#ffd166" emissive="#ffb020" emissiveIntensity={0.6} flatShading />
          </mesh>
          <mesh position={[x, 1, z + 0.03]} scale={[1.6, 2, 0.05]} geometry={unitBox} material={flatMaterial("#ffe8a8")} />
        </>
      );
    }
    case "runofshow-app": {
      // A building shaped like a phone, with a glowing screen.
      const [x, z] = toWorld(b.gx + b.w / 2, b.gy + b.d);
      return (
        <mesh position={[x, 3, z + 0.03]} scale={[1.9, 4.8, 0.05]} geometry={unitBox}>
          <meshStandardMaterial color="#bdf0cf" emissive="#7ee0a6" emissiveIntensity={0.5} flatShading />
        </mesh>
      );
    }
    case "stunt-listing": {
      // Film-studio hangar roof.
      const [x, , z] = blockCenter(b);
      return (
        <mesh position={[x, top, z]} rotation-z={Math.PI / 2} scale={[1, 1, 1]} material={flatMaterial("#6d7a90")}>
          <cylinderGeometry args={[1.7, 1.7, b.w, 8, 1, false, 0, Math.PI]} />
        </mesh>
      );
    }
    case "hello-aya": {
      // Apartment balconies.
      const [x, z] = toWorld(b.gx + b.w / 2, b.gy + b.d);
      return (
        <>
          {[1.6, 2.9, 4.2, 5.5, 6.8, 8.1].map((y) => (
            <mesh key={y} position={[x, y, z + 0.3]} scale={[b.w - 0.6, 0.12, 0.6]} geometry={unitBox} material={flatMaterial("#f1d6c2")} />
          ))}
        </>
      );
    }
    case "minglee":
      return <ChatBubble position={[blockCenter(b)[0], top + 1.6, blockCenter(b)[2]]} />;
    case "bandit-booking": {
      const [x, , z] = blockCenter(b);
      return (
        <mesh position={[x, top + 1.2, z]} material={flatMaterial("#ffd166")}>
          <octahedronGeometry args={[0.6, 0]} />
        </mesh>
      );
    }
    case "gigoshift": {
      const [x, , z] = blockCenter(b);
      return (
        <>
          <Block gx={b.gx + 0.6} gy={b.gy + 0.6} w={0.2} d={0.2} h={2.2} z0={top} color="#5b5f73" />
          <mesh position={[x - 0.3, top + 2.1, z - 0.8]} scale={[2.6, 0.15, 0.15]} geometry={unitBox} material={flatMaterial("#e63946")} />
        </>
      );
    }
    case "hey-planner":
      return <Block gx={b.gx + 0.8} gy={b.gy + 0.6} w={2.6} d={0.25} h={1.2} z0={top} color="#f5efe6" />;
    default:
      return null;
  }
}

/** Roof and base trims per project building; tank spots are relative to its north-west corner. */
const projectTrim: Record<string, { parapet?: boolean; plinth?: boolean; tanks?: [number, number][] }> = {
  "hey-planner": { parapet: true, plinth: true, tanks: [[3.5, 2.4]] },
  "sky-electric": { parapet: true, plinth: true },
  gigoshift: { parapet: true, plinth: true, tanks: [[3.3, 2.3]] },
  "hello-aya": { parapet: true, plinth: true, tanks: [[0.7, 0.7], [1.5, 0.7]] },
  minglee: { parapet: true, plinth: true, tanks: [[3.5, 0.7]] },
  "bandit-booking": { parapet: true, plinth: true, tanks: [[0.7, 0.7]] },
  "stunt-listing": { plinth: true },
  runofshow: { parapet: true, tanks: [[0.7, 0.7]] },
};

function ProjectTrim({ id }: { id: string }) {
  const b = projectBuildings[id];
  const t = projectTrim[id];
  if (!t) return null;
  return (
    <>
      {t.plinth ? <Plinth b={b} /> : null}
      {t.parapet ? <Parapet b={b} /> : null}
      {t.tanks?.map(([dx, dy], i) => (
        <WaterTank key={i} gx={b.gx + dx} gy={b.gy + dy} z0={b.h} color={i % 2 ? "#3d6fb5" : undefined} />
      ))}
    </>
  );
}

function ChatBubble({ position }: { position: [number, number, number] }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 1.6) * 0.15;
  });
  return (
    <group ref={ref} position={position}>
      <mesh scale={[1, 0.75, 0.6]} material={flatMaterial("#f5efe6")}>
        <icosahedronGeometry args={[0.7, 0]} />
      </mesh>
      <mesh position={[-0.35, -0.55, 0]} rotation-z={0.6} material={flatMaterial("#f5efe6")}>
        <coneGeometry args={[0.18, 0.45, 4]} />
      </mesh>
    </group>
  );
}

function ProjectBuilding({ id }: { id: string }) {
  const spec = projectBuildings[id];
  const goTo = useCityStore((s) => s.goTo);
  const setHovered = useCityStore((s) => s.setHovered);
  const hovered = useCityStore((s) => s.hovered === id);
  const selected = useCityStore((s) => s.openSection === "work" && s.projectId === id);
  useCursor(hovered);
  const [x, y, z] = blockCenter(spec);
  const glow = hovered || selected;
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
      <mesh position={[x, y, z]} scale={[spec.w, spec.h, spec.d]} geometry={unitBox}>
        <meshStandardMaterial
          color={spec.color}
          emissive={glow ? "#ffd166" : "#000000"}
          emissiveIntensity={hovered ? 0.16 : selected ? 0.08 : 0}
          flatShading
          roughness={0.9}
        />
      </mesh>
      <ProjectFeature id={id} />
      <ProjectTrim id={id} />
      {selected ? (
        <mesh position={[x, 0.04, z]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[Math.max(spec.w, spec.d) * 0.62, Math.max(spec.w, spec.d) * 0.62 + 0.35, 32]} />
          <meshBasicMaterial color="#ffd166" toneMapped={false} />
        </mesh>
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
      <Tree gx={24.6} gy={12.4} scale={0.8} />
      <Tree gx={30.6} gy={12.8} scale={0.8} />
      <Tree gx={35} gy={9.5} scale={0.8} />
    </Zone>
  );
}

/* ---------------- Bazaar (Skills) ---------------- */

export function Bazaar() {
  const stalls = [18, 23].flatMap((gy) => [1.5, 6.5, 11.5].map((gx) => ({ gx, gy })));
  const produce = ["#f4a261", "#e63946", "#7cb342", "#e9c46a", "#8e4a8c"];
  return (
    <Zone id="skills">
      {stalls.map((s, i) => (
        <group key={i}>
          <Block gx={s.gx} gy={s.gy} w={3} d={2.6} h={1.3} color="#a0785a" />
          <Block gx={s.gx - 0.2} gy={s.gy - 0.2} w={3.4} d={3} h={0.3} z0={1.5} color={truckArt[i % truckArt.length]} />
          <Block gx={s.gx + 0.4} gy={s.gy + 2.7} w={0.6} d={0.6} h={0.5} color="#c98d4f" />
          <Block gx={s.gx + 1.3} gy={s.gy + 2.75} w={0.5} d={0.5} h={0.4} color="#e9c46a" />
          {[0.1, 2.8].map((dx) => (
            <Block key={dx} gx={s.gx + dx - 0.1} gy={s.gy + 2.5} w={0.12} d={0.12} h={1.5} color="#5a3f2c" />
          ))}
          {/* Signboard, produce heaped on the crates, and a grain sack */}
          <Block gx={s.gx + 0.8} gy={s.gy + 2.72} w={1.4} d={0.08} h={0.4} z0={1.8} color="#f5efe6" />
          <Block gx={s.gx + 0.95} gy={s.gy + 2.7} w={1.1} d={0.1} h={0.1} z0={1.95} color={truckArt[(i + 3) % truckArt.length]} />
          {(() => {
            const [ax, az] = toWorld(s.gx + 0.7, s.gy + 3);
            const [bx, bz] = toWorld(s.gx + 1.55, s.gy + 3);
            const [cx, cz] = toWorld(s.gx + 2.35, s.gy + 2.95);
            return (
              <>
                <mesh position={[ax, 0.6, az]} material={flatMaterial(produce[i % produce.length])}>
                  <icosahedronGeometry args={[0.24, 0]} />
                </mesh>
                <mesh position={[bx, 0.48, bz]} material={flatMaterial(produce[(i + 2) % produce.length])}>
                  <icosahedronGeometry args={[0.19, 0]} />
                </mesh>
                <mesh position={[cx, 0.27, cz]} material={flatMaterial("#d9c39a")}>
                  <cylinderGeometry args={[0.12, 0.26, 0.55, 6]} />
                </mesh>
              </>
            );
          })()}
        </group>
      ))}
      <Tree gx={0.6} gy={26.6} />
      <Tree gx={5.2} gy={26.7} />
      <Tree gx={10.2} gy={26.6} />
      <Tree gx={14.6} gy={26.5} />
    </Zone>
  );
}

/* ---------------- Campus (Education) ---------------- */

export function Campus() {
  const [tx, tz] = toWorld(25.3, 25.6);
  return (
    <Zone id="education">
      <Block {...specProps(campusHall)} />
      <Block gx={19.3} gy={17.8} w={6.9} d={5.4} h={0.4} z0={4} color="#b5533c" />
      <Block gx={21.9} gy={22.9} w={1.6} d={0.4} h={2.4} color="#d8c7a6" />
      <Block gx={24.5} gy={24} w={1.6} d={1.6} h={7.5} color="#efe3cc" />
      <mesh position={[tx, 8.4, tz - 0.8]} material={flatMaterial("#b5533c")}>
        <coneGeometry args={[1.35, 1.6, 4]} />
      </mesh>
      <LitRoundel position={[tx, 6.3, tz]} />
      {/* Entrance steps */}
      <Block gx={21.6} gy={23.3} w={2.2} d={0.45} h={0.12} color="#cbbd9f" />
      <Block gx={21.8} gy={23.3} w={1.8} d={0.22} h={0.24} color="#cbbd9f" />
      {/* Flagpole with a green and white flag */}
      <Block gx={27.4} gy={22.4} w={0.08} d={0.08} h={4.3} color="#d0d4e0" />
      <Block gx={27.48} gy={22.42} w={0.25} d={0.04} h={0.55} z0={3.65} color="#f5efe6" />
      <Block gx={27.73} gy={22.42} w={0.65} d={0.04} h={0.55} z0={3.65} color="#1f6b3a" />
      {/* Bench */}
      <Block gx={20.4} gy={24.5} w={1.3} d={0.4} h={0.1} z0={0.32} color="#9a6b45" />
      <Block gx={20.4} gy={24.5} w={1.3} d={0.08} h={0.35} z0={0.42} color="#9a6b45" />
      {[20.5, 21.5].map((gx) => (
        <Block key={gx} gx={gx} gy={24.55} w={0.1} d={0.3} h={0.32} color="#3b3f55" />
      ))}
      <EntranceSign />
      <Tree gx={20} gy={26.4} />
      <Tree gx={22.2} gy={26.4} />
      <Tree gx={27} gy={24.5} />
      <Tree gx={18.6} gy={24.2} />
    </Zone>
  );
}

const indusSign: LogoSign = { logo: "/images/logos/indus-university.png", background: "#fbf7ef", ink: "#80051e" };

/**
 * The university roundel set into the clock tower's south face, in a plain stone rim. The
 * maroon is lit like the rest of the tower; at night only the white lettering and mark glow,
 * as if lit from behind, with a little light bleeding past their edges.
 */
function LitRoundel({ position }: { position: [number, number, number] }) {
  const night = useCityStore((s) => palettes[s.theme].night);
  const face = useMemo(() => logoTexture(indusSign.logo, "#80051e"), []);
  const glow = useMemo(() => logoGlowTexture(indusSign.logo), []);
  return (
    <group position={position}>
      <mesh position={[0, 0, 0.04]} rotation-x={Math.PI / 2} material={flatMaterial("#f5efe6")}>
        <cylinderGeometry args={[0.58, 0.58, 0.08, 32]} />
      </mesh>
      <mesh position={[0, 0, 0.082]}>
        <circleGeometry args={[0.5, 48]} />
        <meshStandardMaterial
          map={face}
          emissiveMap={glow}
          emissive="#ffffff"
          emissiveIntensity={night ? 1.6 : 0}
          roughness={0.85}
        />
      </mesh>
    </group>
  );
}

/** A box in local units, centred on `at`. */
function LocalBox({ size, at, color }: { size: [number, number, number]; at: [number, number, number]; color: string }) {
  return <mesh position={at} scale={size} geometry={unitBox} material={flatMaterial(color)} />;
}

/**
 * University entrance sign on the lawn's south-east corner: brick base and cap, stone wall
 * and a printed face. Turned to face south-east, the way the camera looks at the city,
 * so the name reads square-on instead of slanting.
 */
function EntranceSign() {
  const [x, z] = toWorld(26.3, 26.4);
  const W = 2.5; // wall width
  const H = 1.9; // wall height
  const D = 0.35; // wall thickness
  const BASE = 0.3;
  const inset = 0.12;
  const flowers = ["#e63946", "#f4a261", "#e9c46a", "#e76f9a", "#f5efe6", "#e63946"];
  return (
    <group position={[x, 0, z]} rotation-y={Math.PI / 4}>
      <LocalBox size={[W + 0.3, BASE, D + 0.35]} at={[0, BASE / 2, 0]} color="#b5533c" />
      <LocalBox size={[W, H, D]} at={[0, BASE + H / 2, 0]} color="#e3d5b8" />
      <LocalBox size={[W + 0.2, 0.14, D + 0.15]} at={[0, BASE + H + 0.07, 0]} color="#b5533c" />
      <SignPanel
        sign={indusSign}
        name="Indus University"
        width={W - 2 * inset}
        height={H - 2 * inset}
        position={[0, BASE + H / 2, D / 2 + 0.005]}
      />
      {/* Flower bed in front */}
      <LocalBox size={[W + 0.3, 0.14, 0.28]} at={[0, 0.07, D / 2 + 0.175 + 0.14]} color="#3f7a46" />
      {flowers.map((c, i) => (
        <mesh key={i} position={[-1.2 + i * 0.48, 0.2, D / 2 + 0.315]} material={flatMaterial(c)}>
          <icosahedronGeometry args={[0.07, 0]} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------------- Workshop row (Services) ---------------- */

export function Workshops() {
  const awnings = ["#e63946", "#2a9d8f", "#e9c46a", "#457b9d"];
  return (
    <Zone id="services">
      {[16.8, 19.6, 22.4, 25.2].map((gy, i) => {
        const [x, z] = toWorld(33.3, gy + 1.15);
        return (
          <group key={gy}>
            <Block gx={29.5} gy={gy} w={3.5} d={2.3} h={2.4} color="#e8dcc8" />
            <mesh position={[x, 1.9, z]} rotation-z={-0.35} scale={[0.8, 0.12, 2.1]} geometry={unitBox} material={flatMaterial(awnings[i])} />
            <Block gx={32.95} gy={gy + 0.6} w={0.1} d={1.1} h={1.5} color="#3b3f55" />
            <Block gx={29.8} gy={gy + 0.3} w={0.25} d={1.7} h={0.5} z0={2.4} color={awnings[i]} />
            {i % 2 === 0 ? (
              // A stack of tyres by the door.
              [0.11, 0.33].map((y) => {
                const [tx, tz] = toWorld(34.1, gy + 0.4);
                return (
                  <mesh key={y} position={[tx, y, tz]} rotation-x={Math.PI / 2} material={flatMaterial("#2b2e3c")}>
                    <torusGeometry args={[0.26, 0.11, 5, 10]} />
                  </mesh>
                );
              })
            ) : (
              // A crate with a toolbox on top.
              <>
                <Block gx={33.7} gy={gy + 1.75} w={0.5} d={0.45} h={0.45} color="#c98d4f" />
                <Block gx={33.75} gy={gy + 1.82} w={0.38} d={0.25} h={0.18} z0={0.45} color="#e63946" />
              </>
            )}
          </group>
        );
      })}
      <Tree gx={34.8} gy={16} scale={0.8} />
    </Zone>
  );
}

/* ---------------- Post office (Contact) ---------------- */

export function PostOffice() {
  return (
    <Zone id="contact">
      <Block {...specProps(postOffice)} />
      <Block gx={25.3} gy={30.8} w={6.4} d={4} h={0.4} z0={3.2} color="#7a2a22" />
      <Block gx={27.9} gy={34.5} w={1.2} d={0.15} h={2} color="#3b2320" />
      <Block gx={32.6} gy={33.8} w={0.7} d={0.7} h={1.1} color="#2a9d8f" />
      <Block gx={23.6} gy={33.4} w={1} d={1} h={2} color="#e9c46a" />
      <Block gx={23.75} gy={34.39} w={0.7} d={0.05} h={1.2} z0={0.5} color="#9ad1d4" />
      {/* Front steps, a mailbox slot, and parcels waiting by the door */}
      <Block gx={27.7} gy={34.65} w={1.6} d={0.35} h={0.12} color="#b9a98a" />
      <Block gx={32.7} gy={34.49} w={0.5} d={0.03} h={0.08} z0={0.85} color="#1f2a33" />
      <Block gx={30.2} gy={34.8} w={0.55} d={0.5} h={0.4} color="#c89b62" />
      <Block gx={30.3} gy={34.86} w={0.36} d={0.36} h={0.3} z0={0.4} color="#d9b27a" />
      <Block gx={30.9} gy={34.9} w={0.35} d={0.4} h={0.28} color="#b5895a" />
    </Zone>
  );
}

/* ---------------- Sea View beach (About) ---------------- */

function Palm({ gx, gy, lean = 0.12 }: { gx: number; gy: number; lean?: number }) {
  const [x, z] = toWorld(gx, gy);
  const leaves = useMemo(() => Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2), []);
  return (
    <group position={[x, 0, z]} rotation-z={lean}>
      <mesh position={[0, 1.6, 0]} material={flatMaterial("#8a5a3b")}>
        <cylinderGeometry args={[0.1, 0.16, 3.2, 5]} />
      </mesh>
      {leaves.map((a) => (
        <mesh
          key={a}
          position={[Math.cos(a) * 0.7, 3.1, Math.sin(a) * 0.7]}
          rotation={[0, -a, -0.45]}
          scale={[1.6, 0.06, 0.45]}
          geometry={unitBox}
          material={flatMaterial("#2f7a46")}
        />
      ))}
      <mesh position={[0, 3.25, 0]} material={flatMaterial("#4fa35f")}>
        <icosahedronGeometry args={[0.32, 0]} />
      </mesh>
    </group>
  );
}

function Umbrella({ gx, gy, color }: { gx: number; gy: number; color: string }) {
  const [x, z] = toWorld(gx, gy);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.9, 0]} material={flatMaterial("#f5efe6")}>
        <cylinderGeometry args={[0.05, 0.05, 1.8, 4]} />
      </mesh>
      <mesh position={[0, 1.85, 0]} material={flatMaterial(color)}>
        <coneGeometry args={[1.2, 0.5, 8]} />
      </mesh>
      <mesh position={[0.5, 0.06, 0.6]} rotation-y={0.4} scale={[0.8, 0.06, 1.6]} geometry={unitBox} material={flatMaterial(color === "#e9c46a" ? "#2a9d8f" : "#e9c46a")} />
    </group>
  );
}

function Camel() {
  const legs: [number, number][] = [[14.6, 33.65], [14.6, 33.95], [15.8, 33.65], [15.8, 33.95]];
  return (
    <group>
      {legs.map(([gx, gy]) => (
        <Block key={`${gx}${gy}`} gx={gx} gy={gy} w={0.15} d={0.15} h={0.9} color="#a97c48" />
      ))}
      <Block gx={14.5} gy={33.6} w={1.6} d={0.6} h={0.7} z0={0.9} color="#c89b62" />
      <Block gx={15} gy={33.6} w={0.6} d={0.6} h={0.45} z0={1.6} color="#c89b62" />
      <Block gx={16} gy={33.65} w={0.35} d={0.5} h={1.1} z0={1.2} color="#c89b62" />
      <Block gx={16.05} gy={33.65} w={0.75} d={0.5} h={0.35} z0={2.25} color="#c89b62" />
      <Block gx={14.8} gy={33.55} w={0.9} d={0.7} h={0.12} z0={1.55} color="#e63946" />
    </group>
  );
}

/** A chai kettle and cups resting on the stall's stools. */
function Kettle() {
  const [x, z] = toWorld(9.55, 32.95);
  const [cx, cz] = toWorld(10.65, 32.95);
  return (
    <>
      <mesh position={[x, 0.56, z]} material={flatMaterial("#c0c6cf")}>
        <cylinderGeometry args={[0.1, 0.14, 0.22, 7]} />
      </mesh>
      <mesh position={[x + 0.15, 0.6, z]} rotation-z={-0.9} material={flatMaterial("#c0c6cf")}>
        <cylinderGeometry args={[0.025, 0.035, 0.18, 4]} />
      </mesh>
      {[-0.1, 0.1].map((dx) => (
        <mesh key={dx} position={[cx + dx, 0.5, cz]} material={flatMaterial("#f5efe6")}>
          <cylinderGeometry args={[0.05, 0.04, 0.1, 6]} />
        </mesh>
      ))}
    </>
  );
}

function SandCastle({ gx, gy }: { gx: number; gy: number }) {
  const [x, z] = toWorld(gx, gy);
  const sand = flatMaterial("#d9bd7f");
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.15, 0]} scale={[0.9, 0.3, 0.9]} geometry={unitBox} material={sand} />
      {[[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]].map(([dx, dz]) => (
        <mesh key={`${dx}${dz}`} position={[dx, 0.4, dz]} material={sand}>
          <coneGeometry args={[0.13, 0.25, 5]} />
        </mesh>
      ))}
      <mesh position={[0, 0.45, 0]} material={sand}>
        <cylinderGeometry args={[0.18, 0.22, 0.32, 6]} />
      </mesh>
      <mesh position={[0, 0.75, 0]} scale={[0.02, 0.3, 0.02]} geometry={unitBox} material={flatMaterial("#5a3f2c")} />
      <mesh position={[0.1, 0.84, 0]} scale={[0.18, 0.1, 0.02]} geometry={unitBox} material={flatMaterial("#e63946")} />
    </group>
  );
}

function BeachBall() {
  const [x, z] = toWorld(12.4, 33.2);
  return (
    <group position={[x, 0.24, z]} rotation={[0.4, 0.3, 0.2]}>
      <mesh material={flatMaterial("#f5efe6")}>
        <icosahedronGeometry args={[0.24, 1]} />
      </mesh>
      <mesh scale={[1.02, 0.4, 1.02]} material={flatMaterial("#e63946")}>
        <icosahedronGeometry args={[0.24, 1]} />
      </mesh>
    </group>
  );
}

/** A painted fishing boat pulled up on the sand. */
function FishingBoat() {
  return (
    <group>
      <Block gx={20.3} gy={34.75} w={2} d={0.8} h={0.35} color="#2a9d8f" />
      <Block gx={20.3} gy={34.75} w={2} d={0.8} h={0.1} z0={0.35} color="#e9c46a" />
      <Block gx={22.15} gy={34.85} w={0.35} d={0.6} h={0.55} z0={0.1} color="#2a9d8f" />
      <Block gx={20.45} gy={34.9} w={1.6} d={0.5} h={0.04} z0={0.4} color="#7a5134" />
      <Block gx={21.1} gy={35.1} w={0.07} d={0.07} h={1.6} z0={0.35} color="#5a3f2c" />
      <Block gx={20.5} gy={35.13} w={0.6} d={0.02} h={0.7} z0={1.0} color="#e63946" />
    </group>
  );
}

export function Beach() {
  return (
    <Zone id="about">
      <Palm gx={2} gy={31} />
      <Palm gx={7} gy={30.6} lean={-0.1} />
      <Palm gx={13} gy={31.2} lean={0.08} />
      <Palm gx={20} gy={30.8} lean={-0.14} />
      <Umbrella gx={4.5} gy={33.5} color="#e63946" />
      <Umbrella gx={10.5} gy={34} color="#e9c46a" />
      <Umbrella gx={18.5} gy={33.4} color="#2a9d8f" />
      {/* Chai stall */}
      <Block gx={9} gy={31} w={2.2} d={1.6} h={1.4} color="#f4a261" />
      <Block gx={8.8} gy={30.8} w={2.6} d={2} h={0.25} z0={1.5} color="#e63946" />
      <Block gx={9.3} gy={32.7} w={0.5} d={0.5} h={0.45} color="#7a5134" />
      <Block gx={10.4} gy={32.7} w={0.5} d={0.5} h={0.45} color="#7a5134" />
      <Kettle />
      <Camel />
      <SandCastle gx={6.8} gy={34.6} />
      <BeachBall />
      <FishingBoat />
    </Zone>
  );
}

/* ---------------- Street lamps ---------------- */

let glowTexture: Texture | null = null;
function getGlowTexture(): Texture {
  if (glowTexture) return glowTexture;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (g) {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,226,150,1)");
    grad.addColorStop(0.35, "rgba(255,200,110,0.45)");
    grad.addColorStop(1, "rgba(255,200,110,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  }
  glowTexture = new CanvasTexture(c);
  return glowTexture;
}

const lampSpots: [number, number][] = [
  [2, 13.6], [9, 13.6], [21, 13.6], [33, 13.6], [5, 16.4], [12, 16.4], [24, 16.4], [30, 16.4],
  [15.6, 20], [18.4, 9], [15.6, 31], [24, 27.6], [6, 30.4], [12, 27.6], [34, 27.6],
];

export function StreetLamps() {
  const night = useCityStore((s) => palettes[s.theme].night);
  const texture = useMemo(() => getGlowTexture(), []);
  return (
    <group>
      {lampSpots.map(([gx, gy]) => {
        const [x, z] = toWorld(gx, gy);
        return (
          <group key={`${gx}-${gy}`} position={[x, 0, z]}>
            <mesh position={[0, 0.9, 0]} scale={[0.1, 1.8, 0.1]} geometry={unitBox} material={flatMaterial("#2b2e3c")} />
            <mesh position={[0, 1.85, 0]}>
              <sphereGeometry args={[0.16, 8, 6]} />
              <meshBasicMaterial color={night ? "#fff1c4" : "#d9d6cc"} toneMapped={false} />
            </mesh>
            {night ? (
              <sprite position={[0, 1.85, 0]} scale={2.6}>
                <spriteMaterial map={texture} blending={AdditiveBlending} depthWrite={false} transparent toneMapped={false} />
              </sprite>
            ) : null}
          </group>
        );
      })}
    </group>
  );
}
