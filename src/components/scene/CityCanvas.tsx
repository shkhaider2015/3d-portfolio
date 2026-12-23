"use client";

import { AdaptiveDpr, PerformanceMonitor, Preload } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { useCityStore } from "@/store/useCityStore";
import { Ambient } from "./Ambient";
import { CameraRig } from "./CameraRig";
import { Beach, Bazaar, Campus, Offices, PostOffice, ProjectDistrict, StreetLamps, Workshops } from "./Districts";
import { Lights, Sea, Sky } from "./Environment";
import { Ground } from "./Ground";
import { Horizon } from "./Horizon";
import { LabelLayer, LabelProjector } from "./Labels";
import { Rickshaw } from "./Rickshaw";
import { ACUnits, Windows } from "./Windows";

/** Marks the scene ready after its first rendered frame, then starts the intro ride. */
function ReadySignal() {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    const s = useCityStore.getState();
    s.setSceneReady(true);
    if (s.currentStop === "start" && !s.destination) s.goTo("about");
  });
  return null;
}

/**
 * Stays mounted once loaded: toggling to Simple view hides it and pauses the
 * render loop instead of tearing down the WebGL context and the label layer.
 */
export default function CityCanvas({ active = true }: { active?: boolean }) {
  const [dpr, setDpr] = useState(1.5);
  const setSceneReady = useCityStore((s) => s.setSceneReady);

  useEffect(() => () => setSceneReady(false), [setSceneReady]);

  return (
    <div className={`fixed inset-0 z-0${active ? "" : " hidden"}`} aria-hidden="true">
      <Canvas
        dpr={dpr}
        frameloop={active ? "always" : "never"}
        camera={{ fov: 32, near: 1, far: 1200, position: [50, 40, 50] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <PerformanceMonitor
          onIncline={() => setDpr(Math.min(2, window.devicePixelRatio))}
          onDecline={() => setDpr(1)}
          flipflops={3}
          onFallback={() => setDpr(1)}
        />
        <AdaptiveDpr pixelated />
        <Sky />
        <Lights />
        <Sea />
        <Horizon />
        <Ground />
        <Offices />
        <ProjectDistrict />
        <Bazaar />
        <Campus />
        <Workshops />
        <PostOffice />
        <Beach />
        <StreetLamps />
        <Windows />
        <ACUnits />
        <Rickshaw />
        <Ambient />
        <LabelProjector />
        <CameraRig />
        <ReadySignal />
        <Preload all />
      </Canvas>
      <LabelLayer />
    </div>
  );
}
