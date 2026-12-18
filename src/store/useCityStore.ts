"use client";

import { create } from "zustand";
import type { SectionId } from "@/data/types";
import type { StopId } from "@/lib/world";

export type Theme = "dusk" | "day";

interface Pending {
  section: SectionId;
  projectId: string | null;
}

interface CityState {
  /** Where the rickshaw is parked (or last parked, while driving). */
  currentStop: StopId;
  /** Where the rickshaw is driving to; null when parked. */
  destination: SectionId | null;
  /** Project to open on arrival at the Work stop. */
  arrivalProjectId: string | null;
  /** A stop picked while the rickshaw was already driving. */
  pending: Pending | null;
  /** Section whose panel is open. */
  openSection: SectionId | null;
  /** Project shown in the Work panel; null shows the project list. */
  projectId: string | null;
  theme: Theme;
  hovered: string | null;
  sceneReady: boolean;
  /** The visitor chose Simple view (true), 3D view (false) or nothing yet (null). */
  preferSimple: boolean | null;

  goTo: (section: SectionId, projectId?: string | null) => void;
  arrive: () => void;
  closePanel: () => void;
  showProject: (projectId: string | null) => void;
  setTheme: (theme: Theme) => void;
  setHovered: (id: string | null) => void;
  setSceneReady: (ready: boolean) => void;
  setPreferSimple: (value: boolean) => void;
}

export const useCityStore = create<CityState>((set, get) => ({
  currentStop: "start",
  destination: null,
  arrivalProjectId: null,
  pending: null,
  openSection: null,
  projectId: null,
  theme: "dusk",
  hovered: null,
  sceneReady: false,
  preferSimple: null,

  goTo: (section, projectId = null) => {
    const s = get();
    if (s.destination) {
      set({ pending: { section, projectId } });
      return;
    }
    if (s.currentStop === section) {
      set({ openSection: section, projectId });
      return;
    }
    set({ destination: section, arrivalProjectId: projectId, openSection: null, projectId: null });
  },

  arrive: () => {
    const s = get();
    if (!s.destination) return;
    const reached = s.destination;
    set({
      currentStop: reached,
      destination: null,
      openSection: reached,
      projectId: s.arrivalProjectId,
      arrivalProjectId: null,
      pending: null,
    });
    if (s.pending && (s.pending.section !== reached || s.pending.projectId !== s.arrivalProjectId)) {
      get().goTo(s.pending.section, s.pending.projectId);
    }
  },

  closePanel: () => set({ openSection: null, projectId: null }),
  showProject: (projectId) => set({ projectId }),
  setTheme: (theme) => set({ theme }),
  setHovered: (hovered) => set({ hovered }),
  setSceneReady: (sceneReady) => set({ sceneReady }),
  setPreferSimple: (preferSimple) => {
    try {
      localStorage.setItem("karachi-city:simple", preferSimple ? "1" : "0");
    } catch {
      /* storage unavailable */
    }
    set({ preferSimple });
  },
}));
