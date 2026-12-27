"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, type ReactNode } from "react";
import { Vector3 } from "three";
import { getProject } from "@/data/projects";
import { sectionById } from "@/data/sections";
import type { SectionId } from "@/data/types";
import { blockCenter, officeTowers, projectBuildings, type Vec3 } from "@/lib/world";
import { useCityStore } from "@/store/useCityStore";

/*
 * Floating labels are plain DOM in the main React tree, laid over the canvas.
 * <LabelProjector> (inside the Canvas) projects each anchor every frame and
 * writes the transform straight to the element, so moving the camera causes
 * no React renders. This replaces drei <Html>, whose per-label React roots
 * break on unmount in React 19.
 */

type Anchor = { el: HTMLElement; pos: Vector3; minor: boolean; priority: number };
const anchors = new Map<string, Anchor>();
const tmp = new Vector3();

type Placed = { a: Anchor; x: number; y: number; z: number; scale: number; w: number; h: number };
const GAP = 6; // px kept clear around each label

/**
 * Projects every label to the screen, then lays them out in priority order and
 * hides any that would overlap a label already placed, so signs never stack.
 */
export function LabelProjector() {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  useFrame(() => {
    const hw = size.width / 2;
    const hh = size.height / 2;
    const candidates: Placed[] = [];
    const hidden: HTMLElement[] = [];

    // Pass 1, reads only: project and measure.
    for (const a of anchors.values()) {
      const { el, pos, minor } = a;
      tmp.copy(pos).project(camera);
      const dist = camera.position.distanceTo(pos);
      const faded = el.firstElementChild?.classList.contains("opacity-0") ?? true;
      // Behind the camera, well outside the view, faded out, or a small label seen from far away.
      if (faded || tmp.z > 1 || Math.abs(tmp.x) > 1.3 || Math.abs(tmp.y) > 1.3 || (minor && dist > 62)) {
        hidden.push(el);
        continue;
      }
      const scale = Math.min(1, Math.max(0.6, 38 / dist));
      candidates.push({ a, x: tmp.x * hw + hw, y: -tmp.y * hh + hh, z: tmp.z, scale, w: el.offsetWidth * scale, h: el.offsetHeight * scale });
    }

    // Higher priority first; among equals, nearer first.
    candidates.sort((p, q) => q.a.priority - p.a.priority || p.z - q.z);
    const placed: Placed[] = [];
    for (const c of candidates) {
      const hit = placed.some(
        (p) => Math.abs(p.x - c.x) * 2 < p.w + c.w + GAP * 2 && Math.abs(p.y - c.y) * 2 < p.h + c.h + GAP * 2,
      );
      if (hit) hidden.push(c.a.el);
      else placed.push(c);
    }

    // Pass 2, writes only.
    for (const el of hidden) el.style.visibility = "hidden";
    for (const p of placed) {
      const { el } = p.a;
      el.style.visibility = "";
      el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${p.scale.toFixed(3)})`;
      el.style.zIndex = String(Math.round((1 - p.z) * 1e5));
    }
  });
  return null;
}

function Anchored({
  id,
  position,
  minor = false,
  priority = 1,
  children,
}: {
  id: string;
  position: Vec3;
  /** Small labels that are hidden when the camera is far away. */
  minor?: boolean;
  /** Wins over lower-priority labels when two would overlap on screen. */
  priority?: number;
  children: ReactNode;
}) {
  const [x, y, z] = position;
  const ref = useCallback(
    (el: HTMLDivElement | null) => {
      if (!el) return;
      anchors.set(id, { el, pos: new Vector3(x, y, z), minor, priority });
      return () => {
        anchors.delete(id);
      };
    },
    [id, x, y, z, minor, priority],
  );
  return (
    <div ref={ref} className="absolute left-0 top-0 will-change-transform" style={{ visibility: "hidden" }}>
      {children}
    </div>
  );
}

const zoneLabelPositions: Record<SectionId, Vec3> = {
  about: [-9, 4.5, 15.5],
  work: [9, 12.5, -10],
  // Above the KamelPay tower's antenna, clear of the logo signs on its top floor.
  experience: [-14.5, 18.8, -14.5],
  skills: [-10, 4, 4.5],
  education: [5, 10.5, 5],
  services: [13.5, 5, 4],
  contact: [10.5, 6, 14.5],
};

const hiddenCls = " pointer-events-none opacity-0";

function ZoneLabel({ id, visible }: { id: SectionId; visible: boolean }) {
  const goTo = useCityStore((s) => s.goTo);
  const meta = sectionById[id];
  return (
    <Anchored id={`zone:${id}`} priority={3} position={zoneLabelPositions[id]}>
      <button
        type="button"
        tabIndex={-1}
        onClick={() => goTo(id)}
        className={`city-label flex items-center gap-2.5 rounded-full border bg-ink-800/90 py-1.5 pl-3 pr-4 text-left shadow-lg backdrop-blur transition-opacity hover:bg-ink-700${visible ? "" : hiddenCls}`}
        style={{ borderColor: meta.color }}
      >
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: meta.color }} />
        <span className="flex flex-col leading-tight">
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{meta.place}</span>
          <span className="font-display text-sm font-bold text-cream">{meta.label}</span>
        </span>
      </button>
    </Anchored>
  );
}

/** Extra height for the badges of buildings with something tall on the roof. */
const featureLift: Record<string, number> = {
  minglee: 2,
  "bandit-booking": 2,
  gigoshift: 2.8,
  "hey-planner": 1.4,
  "stunt-listing": 1.4,
  runofshow: 0.9,
  "sky-electric": 0.5,
};

function ProjectBadge({ id, visible }: { id: string; visible: boolean }) {
  const spec = projectBuildings[id];
  const project = getProject(id);
  const goTo = useCityStore((s) => s.goTo);
  const setHovered = useCityStore((s) => s.setHovered);
  const expanded = useCityStore(
    (s) => s.hovered === id || (s.openSection === "work" && s.projectId === id),
  );
  if (!project) return null;
  const [x, , z] = blockCenter(spec);
  return (
    <Anchored id={`project:${id}`} minor priority={expanded ? 4 : 1} position={[x, spec.h + 1.1 + (featureLift[id] ?? 0), z]}>
      <button
        type="button"
        tabIndex={-1}
        onClick={() => goTo("work", id)}
        onPointerEnter={() => setHovered(id)}
        onPointerLeave={() => setHovered(null)}
        className={`city-label flex h-7 items-center rounded-full border border-rickshaw font-display text-xs font-bold shadow-md transition-opacity${visible ? "" : hiddenCls} ${
          expanded ? "bg-rickshaw px-3 text-ink-900" : "w-7 justify-center bg-ink-800/90 text-rickshaw"
        }`}
      >
        {expanded ? `${project.number} · ${project.title}` : project.number}
      </button>
    </Anchored>
  );
}

/** How far above its roof each office label floats: clear of the mast, the billboard and the huts. */
const officeLift: Record<string, number> = { kamelpay: 3.9, "sky-electric-office": 2.5 };

function OfficeLabels({ visible }: { visible: boolean }) {
  return (
    <>
      {officeTowers.map((t) => {
        const [x, , z] = blockCenter(t);
        return (
          <Anchored key={t.id} id={`office:${t.id}`} priority={2} position={[x, t.h + (officeLift[t.id] ?? 1.7), z]}>
            <span className={`city-label rounded-full bg-ink-800/90 px-2.5 py-1 text-xs font-semibold text-sky shadow-md transition-opacity${visible ? "" : hiddenCls}`}>
              {t.label}
            </span>
          </Anchored>
        );
      })}
    </>
  );
}

/** DOM overlay rendered next to the <Canvas>. Decorative: the nav bar is the accessible way around. */
export function LabelLayer() {
  const openSection = useCityStore((s) => s.openSection);
  const destination = useCityStore((s) => s.destination);
  const showZones = !openSection;
  const showProjects = !openSection || openSection === "work";
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {(Object.keys(zoneLabelPositions) as SectionId[]).map((id) => (
        <ZoneLabel key={id} id={id} visible={showZones && id !== destination} />
      ))}
      {Object.keys(projectBuildings).map((id) => (
        <ProjectBadge key={id} id={id} visible={showProjects} />
      ))}
      <OfficeLabels visible={openSection === "experience"} />
    </div>
  );
}
