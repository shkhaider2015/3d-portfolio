"use client";

import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { useCityStore } from "@/store/useCityStore";
import { Ambient } from "./Ambient";
import { Baked } from "./Baked";
import { CameraRig } from "./CameraRig";
import { drawOrder, getCity, type City } from "./city";
import { CompileShaders } from "./CompileShaders";
import { Beach, Bazaar, Campus, Offices, PostOffice, ProjectDistrict, Workshops } from "./Districts";
import { Lights, Sea, Sky } from "./Environment";
import { GroundPlots } from "./Ground";
import { Halos } from "./Halos";
import { ProjectHighlight } from "./Highlight";
import { Horizon } from "./Horizon";
import { LabelLayer, LabelProjector } from "./Labels";
import type { District } from "./plan";
import { Rickshaw } from "./Rickshaw";
import { setCityTime } from "./surfaces";

/** Everything that stands still, with the glow of its lamps. */
function Scenery({ city: { parts, halos } }: { city: City }) {
  useFrame(({ clock }) => setCityTime(clock.elapsedTime));
  return (
    <>
      {Object.entries(parts).map(([district, list]) => (
        <Baked key={district} parts={list} order={drawOrder(district as District)} />
      ))}
      <Halos halos={halos} />
      <ProjectHighlight parts={parts.projects} />
    </>
  );
}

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

/** The sharpest the canvas gets, in its own pixels per CSS pixel: the screen's sharpness, up to 2. */
const sharpest = () => Math.min(2, Math.max(1, window.devicePixelRatio));

/**
 * Stays mounted once loaded: toggling to Simple view hides it and pauses the
 * render loop instead of tearing down the WebGL context and the label layer.
 */
export default function CityCanvas({ active = true }: { active?: boolean }) {
  const [dpr, setDpr] = useState(() => Math.min(1.5, sharpest()));
  const [city, setCity] = useState<City | null>(null);
  const setSceneReady = useCityStore((s) => s.setSceneReady);

  useEffect(() => void getCity().then(setCity), []);
  useEffect(() => () => setSceneReady(false), [setSceneReady]);

  return (
    <div className={`fixed inset-0 z-0${active ? "" : " hidden"}`} aria-hidden="true">
      <Canvas
        dpr={dpr}
        shadows="percentage"
        frameloop={active && city ? "always" : "never"}
        camera={{ fov: 32, near: 1, far: 1200, position: [50, 40, 50] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        {/* Small steps, so that it settles at the sharpest picture the device can keep up with. */}
        <PerformanceMonitor
          onIncline={() => setDpr((now) => Math.min(sharpest(), now + 0.25))}
          onDecline={() => setDpr((now) => Math.max(1, now - 0.25))}
        />
        <AdaptiveDpr pixelated />
        <Sky />
        <Lights />
        <Sea />
        <Horizon />
        <GroundPlots />
        <Offices />
        <ProjectDistrict />
        <Bazaar />
        <Campus />
        <Workshops />
        <PostOffice />
        <Beach />
        <Rickshaw />
        <Ambient />
        <LabelProjector />
        <CameraRig />
        <CompileShaders />
        {city ? (
          <>
            <Scenery city={city} />
            <ReadySignal />
          </>
        ) : null}
      </Canvas>
      <LabelLayer />
    </div>
  );
}
