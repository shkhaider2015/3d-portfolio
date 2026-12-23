"use client";

import { CameraControls, CameraControlsImpl } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { stops } from "@/lib/world";
import { useCityStore } from "@/store/useCityStore";
import { rickshawLive } from "./Rickshaw";

const { ACTION } = CameraControlsImpl;
const AZIMUTH = Math.PI / 4;
const POLAR = 0.98;
const FOLLOW_DISTANCE = 40;
/** How far visitors may orbit either side of the framed view: 90° each way, 180° in all, never round to the back. */
const ORBIT_RANGE = Math.PI / 2;

/** Turns the camera to a stop's angle; visitors may orbit only around that angle. */
function aim(c: CameraControls, azimuth: number, polar: number) {
  c.minAzimuthAngle = azimuth - ORBIT_RANGE;
  c.maxAzimuthAngle = azimuth + ORBIT_RANGE;
  c.rotateTo(azimuth, polar, true);
}

/**
 * Guided camera: follows the rickshaw while it drives, then frames the stop.
 * Visitors can still orbit a little and zoom.
 */
export function CameraRig() {
  const ref = useRef<CameraControls>(null);
  const size = useThree((s) => s.size);
  const destination = useCityStore((s) => s.destination);
  const currentStop = useCityStore((s) => s.currentStop);
  const openSection = useCityStore((s) => s.openSection);
  const desktop = size.width >= 768;

  // Opening view over the whole city.
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const d = stops.start.distance;
    const [tx, ty, tz] = stops.start.focus;
    c.setLookAt(
      tx + d * Math.sin(POLAR) * Math.sin(AZIMUTH),
      ty + d * Math.cos(POLAR),
      tz + d * Math.sin(POLAR) * Math.cos(AZIMUTH),
      tx,
      ty,
      tz,
      false,
    );
    c.minAzimuthAngle = AZIMUTH - ORBIT_RANGE;
    c.maxAzimuthAngle = AZIMUTH + ORBIT_RANGE;
  }, []);

  // Start following when a drive begins.
  useEffect(() => {
    const c = ref.current;
    if (!c || !destination) return;
    c.dollyTo(FOLLOW_DISTANCE, true);
    c.setFocalOffset(0, 0, 0, true);
    aim(c, AZIMUTH, POLAR);
  }, [destination]);

  // Frame the stop once parked, leaving room for the panel.
  useEffect(() => {
    const c = ref.current;
    if (!c || destination || currentStop === "start") return;
    const stop = stops[currentStop];
    c.moveTo(...stop.focus, true);
    aim(c, stop.azimuth ?? AZIMUTH, stop.polar ?? POLAR);
    c.dollyTo(desktop ? stop.distance : stop.distance * 1.35, true);
    if (openSection) {
      if (desktop) c.setFocalOffset(stop.distance * 0.16, 0, 0, true);
      // Phones: the bottom sheet covers ~58% of the screen, so lift the stop into the top part.
      else c.setFocalOffset(0, stop.distance * 0.2, 0, true);
    } else {
      c.setFocalOffset(0, 0, 0, true);
    }
  }, [currentStop, destination, openSection, desktop]);

  useFrame(() => {
    const c = ref.current;
    if (c && rickshawLive.driving) c.moveTo(rickshawLive.x, 0.8, rickshawLive.z, true);
  });

  return (
    <CameraControls
      ref={ref}
      makeDefault
      smoothTime={0.6}
      minDistance={14}
      maxDistance={75}
      minPolarAngle={0.45}
      // Low enough to tilt up and see the far coast across the sea (Horizon.tsx).
      maxPolarAngle={1.42}
      dollyToCursor={false}
      mouseButtons={{ left: ACTION.ROTATE, middle: ACTION.DOLLY, right: ACTION.NONE, wheel: ACTION.DOLLY }}
      touches={{ one: ACTION.TOUCH_ROTATE, two: ACTION.TOUCH_DOLLY, three: ACTION.NONE }}
    />
  );
}
