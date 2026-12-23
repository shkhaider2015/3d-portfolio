import type { Theme } from "@/store/useCityStore";

export interface Palette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  fog: string;
  sea: string;
  sun: string;
  sunPosition: [number, number, number];
  keyLight: string;
  keyIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  windowLit: string;
  windowDark: string;
  night: boolean;
  island: string;
  islandSide: string;
  /** Far coast across the sea (`Horizon.tsx`). */
  farLand: string;
  farCity: string;
  farHills: string;
}

export const palettes: Record<Theme, Palette> = {
  dusk: {
    skyTop: "#16163a",
    skyMid: "#4a3466",
    skyBottom: "#f08a5d",
    fog: "#5b4068",
    sea: "#3b7f99",
    sun: "#ffb36b",
    // Far out, beyond the far coast, so the sun always sits behind it.
    sunPosition: [-160, 20, -345],
    keyLight: "#ffc49a",
    keyIntensity: 1.6,
    hemiSky: "#9d8fd6",
    hemiGround: "#4a3528",
    hemiIntensity: 1.1,
    windowLit: "#ffd27a",
    windowDark: "#3b3f55",
    night: true,
    island: "#bca784",
    islandSide: "#8f7a58",
    farLand: "#3a2c45",
    farCity: "#2c2340",
    farHills: "#3d2f52",
  },
  day: {
    skyTop: "#3f8fd2",
    skyMid: "#8fcbed",
    skyBottom: "#f6e7c8",
    fog: "#cfe6f2",
    sea: "#2a93ad",
    sun: "#fff4cf",
    sunPosition: [-60, 110, -120],
    keyLight: "#fff6e8",
    keyIntensity: 2.6,
    hemiSky: "#d8ecff",
    hemiGround: "#9c8a6a",
    hemiIntensity: 1.3,
    windowLit: "#a9c9df",
    windowDark: "#7b95aa",
    night: false,
    island: "#cdb894",
    islandSide: "#9c865f",
    farLand: "#b8a98a",
    farCity: "#9aa7b4",
    farHills: "#8f9c8a",
  },
};

/** Truck-art accent colours, used for canopies, awnings and trims. */
export const truckArt = ["#e63946", "#f4a261", "#2a9d8f", "#e9c46a", "#457b9d", "#e76f9a"];
