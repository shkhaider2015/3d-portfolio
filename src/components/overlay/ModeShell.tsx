"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { useViewMode } from "@/lib/useViewMode";
import { useCityStore } from "@/store/useCityStore";
import { Loader } from "./Loader";
import { NavBar } from "./NavBar";
import { SectionPanel } from "./SectionPanel";

const CityCanvas = dynamic(() => import("../scene/CityCanvas"), { ssr: false });

function Hint() {
  const openSection = useCityStore((s) => s.openSection);
  const destination = useCityStore((s) => s.destination);
  const currentStop = useCityStore((s) => s.currentStop);
  if (openSection || currentStop === "start") return null;
  return (
    <p
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-1/2 z-20 w-max max-w-[90vw] -translate-x-1/2 rounded-full border border-cream/15 bg-ink-800/85 px-4 py-2.5 text-center text-sm text-cream-soft backdrop-blur"
    >
      {destination ? "Hold on, the rickshaw is on its way…" : "Pick a stop above or tap a building. The rickshaw drives you there."}
    </p>
  );
}

/**
 * Chooses between the 3D city and Simple view. The Simple view markup is always
 * rendered on the server; in 3D mode it stays in the page for crawlers but is
 * hidden and inert.
 */
export function ModeShell({ simple }: { simple: ReactNode }) {
  const { mode, canUse3d } = useViewMode();
  const sceneReady = useCityStore((s) => s.sceneReady);
  const is3d = mode === "3d";
  // Once the city has loaded, keep it mounted (paused) so switching views is cheap.
  const [cityLoaded, setCityLoaded] = useState(false);
  if (is3d && !cityLoaded) setCityLoaded(true);

  return (
    <>
      <NavBar mode={mode} canUse3d={canUse3d} />
      <div className={is3d ? "sr-only" : undefined} inert={is3d} data-simple-view>
        {simple}
      </div>
      {cityLoaded ? <CityCanvas active={is3d} /> : null}
      {is3d ? (
        <>
          <SectionPanel />
          <Hint />
        </>
      ) : null}
      {mode === null || (is3d && !sceneReady) ? <Loader /> : null}
    </>
  );
}
