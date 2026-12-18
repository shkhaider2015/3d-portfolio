"use client";

import { useSyncExternalStore } from "react";
import { useCityStore } from "@/store/useCityStore";

export type ViewMode = "3d" | "simple";

let webglCache: boolean | null = null;
function hasWebGL(): boolean {
  if (webglCache !== null) return webglCache;
  try {
    const canvas = document.createElement("canvas");
    webglCache = Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    webglCache = false;
  }
  return webglCache;
}

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** "w1r0p1" style key: WebGL, reduced motion, stored preference (1, 0 or - for none). */
function getSnapshot(): string {
  let stored = "-";
  try {
    const v = localStorage.getItem("karachi-city:simple");
    if (v === "1" || v === "0") stored = v;
  } catch {
    /* storage unavailable */
  }
  return `w${hasWebGL() ? 1 : 0}r${window.matchMedia(REDUCED).matches ? 1 : 0}p${stored}`;
}

const getServerSnapshot = () => "";

/**
 * Which view to show. Returns null during server rendering and hydration.
 * 3D needs WebGL; reduced motion picks Simple view unless the visitor chose 3D.
 */
export function useViewMode(): { mode: ViewMode | null; canUse3d: boolean } {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const preferSimple = useCityStore((s) => s.preferSimple);
  if (!snap) return { mode: null, canUse3d: false };
  const webgl = snap[1] === "1";
  const reduced = snap[3] === "1";
  const stored = snap[5];
  const choice = preferSimple ?? (stored === "-" ? null : stored === "1");
  if (!webgl) return { mode: "simple", canUse3d: false };
  if (choice !== null) return { mode: choice ? "simple" : "3d", canUse3d: true };
  return { mode: reduced ? "simple" : "3d", canUse3d: true };
}
