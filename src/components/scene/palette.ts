import type { Theme } from "@/store/useCityStore";

export interface Palette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  fog: string;
  sea: string;
  seaShallow: string;
  sun: string;
  sunPosition: [number, number, number];
  keyLight: string;
  keyIntensity: number;
  /** Direction the key light, which casts the shadows, shines from. */
  keyPosition: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  /** Strength of the light and reflections that come from the sky itself. */
  skyLight: number;
  /** Tint of the glow in lit windows. */
  windowLit: string;
  /** Tint of the rooms behind the glass. */
  windowDark: string;
  /** Strength of the lamplight pools around street lamps and shopfronts. */
  lampPower: number;
  night: boolean;
  /** Far coast across the sea (`Horizon.tsx`). */
  farLand: string;
  farCity: string;
  farHills: string;
  /** What the far hills fade into. */
  haze: string;
}

export const palettes: Record<Theme, Palette> = {
  dusk: {
    skyTop: "#16163a",
    skyMid: "#4a3466",
    skyBottom: "#f08a5d",
    fog: "#5b4068",
    sea: "#1d4a63",
    seaShallow: "#4d8f98",
    sun: "#ffb36b",
    // Far out, beyond the far coast, so the sun always sits behind it.
    sunPosition: [-160, 20, -345],
    keyLight: "#ffc49c",
    keyIntensity: 1.7,
    keyPosition: [-14, 38, 44],
    hemiSky: "#8f92e6",
    hemiGround: "#4b3b4a",
    hemiIntensity: 1.1,
    skyLight: 0.8,
    windowLit: "#ffe2b0",
    windowDark: "#4a5068",
    lampPower: 2.4,
    night: true,
    farLand: "#3a2c45",
    farCity: "#2c2340",
    farHills: "#3d2f52",
    haze: "#5a3f68",
  },
  day: {
    skyTop: "#3f8fd2",
    skyMid: "#8fcbed",
    skyBottom: "#f6e7c8",
    fog: "#cfe6f2",
    sea: "#17596f",
    seaShallow: "#52aaa6",
    sun: "#fff4cf",
    sunPosition: [-60, 110, -120],
    keyLight: "#fff1dc",
    keyIntensity: 3.6,
    keyPosition: [12, 46, 40],
    hemiSky: "#d8ecff",
    hemiGround: "#9c8a6a",
    hemiIntensity: 0.45,
    skyLight: 0.75,
    windowLit: "#a9c9df",
    windowDark: "#7b95aa",
    lampPower: 0,
    night: false,
    farLand: "#b8a98a",
    farCity: "#9aa7b4",
    farHills: "#7f8f86",
    haze: "#9cc0d6",
  },
};

/** Truck-art accent colours, used for canopies, awnings and trims. */
export const truckArt = ["#e63946", "#f4a261", "#2a9d8f", "#e9c46a", "#457b9d", "#e76f9a"];
