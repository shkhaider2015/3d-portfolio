"use client";

import type { ThreeEvent } from "@react-three/fiber";
import type { SectionId } from "@/data/types";
import { useCityStore } from "@/store/useCityStore";
import { Hit } from "./Baked";

/** The plot of each zone. Clicking the ground anywhere on it sends the rickshaw there. */
const zonePlots: { id: SectionId; gx: number; gy: number; w: number; d: number }[] = [
  { id: "experience", gx: 0, gy: 0, w: 16, d: 14 },
  { id: "work", gx: 18, gy: 0, w: 18, d: 14 },
  { id: "skills", gx: 0, gy: 16, w: 16, d: 12 },
  { id: "education", gx: 18, gy: 16, w: 10, d: 12 },
  { id: "services", gx: 28, gy: 16, w: 8, d: 12 },
  { id: "about", gx: 0, gy: 30, w: 23, d: 8 },
  { id: "contact", gx: 23, gy: 30, w: 13, d: 6 },
];

/** True when the pointer moved enough to count as a camera drag, not a click. */
export const wasDrag = (e: ThreeEvent<MouseEvent>) => e.delta > 6;

/** Makes the ground clickable. The ground itself is scenery (`build/ground.ts`). */
export function GroundPlots() {
  const goTo = useCityStore((s) => s.goTo);
  return zonePlots.map(({ id, gx, gy, w, d }) => (
    <Hit
      key={id}
      at={[gx, gy, -0.05]}
      size={[w, d, 0.1]}
      onClick={(e) => {
        if (wasDrag(e)) return;
        e.stopPropagation();
        goTo(id);
      }}
    />
  ));
}
