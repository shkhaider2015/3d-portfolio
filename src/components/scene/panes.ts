import { CanvasTexture, SRGBColorSpace } from "three";
import { rng } from "@/lib/random";
import type { UvRect } from "./kit";

/*
 * What you see through the city's windows: curtains, blinds, a lamp, someone's shelves.
 * The top row of the atlas is for rooms that light up at night, the bottom row for rooms
 * that stay dark. One texture shows the rooms by day, the other only what glows.
 */

const TILE = 128;

type G = CanvasRenderingContext2D;
/** Paints one room, TILE x TILE, by day or (`lit`) as it glows at night. */
type Room = (g: G, lit: boolean) => void;

function fill(g: G, colors: string[], x = 0, y = 0, w = TILE, h = TILE) {
  const fade = g.createLinearGradient(0, y, 0, y + h);
  colors.forEach((c, i) => fade.addColorStop(i / (colors.length - 1), c));
  g.fillStyle = fade;
  g.fillRect(x, y, w, h);
}

function box(g: G, color: string, x: number, y: number, w: number, h: number) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
}

function lamp(g: G, color: string, x: number, y: number, r: number) {
  const fade = g.createRadialGradient(x, y, 0, x, y, r);
  fade.addColorStop(0, color);
  fade.addColorStop(1, "transparent");
  g.fillStyle = fade;
  g.fillRect(0, 0, TILE, TILE);
}

/** Hanging cloth with soft folds. */
function drape(g: G, color: string, x: number, w: number, fold: number, depth: number) {
  box(g, color, x, 0, w, TILE);
  for (let i = 0; i < w; i += fold) {
    const crease = g.createLinearGradient(x + i, 0, x + i + fold, 0);
    crease.addColorStop(0, `rgba(0,0,0,${depth})`);
    crease.addColorStop(0.45, "rgba(255,255,255,0.12)");
    crease.addColorStop(1, `rgba(0,0,0,${depth * 0.7})`);
    g.fillStyle = crease;
    g.fillRect(x + i, 0, Math.min(fold, w - i), TILE);
  }
}

const day = ["#7d8890", "#5b656c", "#454d53"];

const rooms: Room[] = [
  // A pendant lamp over a sofa.
  (g, lit) => {
    fill(g, lit ? ["#f2b45c", "#e19a43", "#a4632a"] : day);
    if (lit) lamp(g, "#fff3cf", 66, 34, 58);
    box(g, lit ? "#5b2f12" : "#3a3f43", 18, 92, 78, 36);
    box(g, lit ? "#74421c" : "#4a5054", 14, 84, 14, 44);
    box(g, lit ? "#fff8e4" : "#8b949a", 58, 26, 16, 7);
    drape(g, lit ? "#c8803c" : "#b9a890", 0, 16, 8, 0.25);
  },
  // Heavy curtains drawn to either side.
  (g, lit) => {
    fill(g, lit ? ["#ffd98c", "#f0ab52", "#b87432"] : day);
    if (lit) lamp(g, "#fff1c4", 64, 40, 46);
    drape(g, lit ? "#b4472e" : "#a4564a", 0, 38, 10, 0.32);
    drape(g, lit ? "#b4472e" : "#a4564a", 92, 36, 10, 0.32);
    box(g, lit ? "#7c2d1b" : "#7a4138", 0, 0, TILE, 12);
  },
  // Net curtains right across.
  (g, lit) => {
    fill(g, lit ? ["#ffe2a6", "#f8c674", "#d8964a"] : ["#c9cdcf", "#b4babd", "#9aa2a6"]);
    drape(g, lit ? "rgba(255,226,170,0.4)" : "rgba(222,226,228,0.6)", 0, TILE, 13, 0.16);
  },
  // Office blinds, tilted open.
  (g, lit) => {
    fill(g, lit ? ["#fff1d2", "#ffe3b0", "#e8b878"] : day);
    for (let y = 4; y < TILE; y += 9) {
      box(g, lit ? "#c99a5e" : "#c6ccd0", 0, y, TILE, 4);
      box(g, "rgba(0,0,0,0.28)", 0, y + 4, TILE, 1.5);
    }
    box(g, "rgba(0,0,0,0.35)", 30, 0, 1.5, TILE);
    box(g, "rgba(0,0,0,0.35)", 98, 0, 1.5, TILE);
  },
  // An office under tube lights, with screens on the desks.
  (g, lit) => {
    fill(g, lit ? ["#eaf2ff", "#cfdcf0", "#8fa1b8"] : day);
    if (lit) for (const y of [14, 27]) box(g, "#ffffff", 14, y, 100, 4);
    box(g, lit ? "#53637a" : "#3a4248", 0, 88, TILE, 40);
    for (const x of [16, 56, 94]) {
      box(g, lit ? "#26303f" : "#2a3035", x, 66, 24, 20);
      box(g, lit ? "#9fd0ff" : "#59646b", x + 2, 68, 20, 14);
    }
  },
  // A roller blind half down.
  (g, lit) => {
    fill(g, lit ? ["#ffcf7d", "#efa850", "#a5672d"] : day);
    if (lit) lamp(g, "#fff0c2", 90, 76, 40);
    box(g, lit ? "#e2a45c" : "#cfc6b3", 0, 0, TILE, 58);
    box(g, "rgba(0,0,0,0.3)", 0, 56, TILE, 4);
    box(g, lit ? "#4f2c13" : "#363c40", 20, 98, 34, 30);
  },
  // Shelves full of books.
  (g, lit) => {
    fill(g, lit ? ["#ffd086", "#e8a04c", "#9c5e28"] : day);
    if (lit) lamp(g, "#ffeebf", 100, 30, 50);
    const pick = rng(5);
    for (let y = 10; y < 118; y += 27) {
      for (let x = 8; x < 86; ) {
        const w = 4 + pick() * 5;
        const h = 14 + pick() * 8;
        box(g, lit ? ["#7a2f1c", "#3c4a2c", "#8a5a1e", "#2f3f55"][Math.floor(pick() * 4)] : ["#6a4a42", "#525c48", "#70634a", "#4a5662"][Math.floor(pick() * 4)], x, y + 22 - h, w, h);
        x += w + 1;
      }
      box(g, lit ? "#4c2a12" : "#33393d", 4, y + 22, 86, 4);
    }
  },
  // A dim room with the television on, and a plant on the sill.
  (g, lit) => {
    fill(g, lit ? ["#6d5240", "#59463c", "#3d3230"] : day);
    if (lit) lamp(g, "#a8d4ff", 40, 78, 52);
    box(g, lit ? "#d6ecff" : "#2b3135", 22, 66, 40, 24);
    drape(g, lit ? "#5d4434" : "#8f9a8a", 100, 28, 9, 0.3);
    g.fillStyle = lit ? "#1d2416" : "#4d6b45";
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.ellipse(82 + Math.cos(i * 2.4) * 11, 100 + Math.sin(i * 2.4) * 11, 10, 4, i * 0.7, 0, Math.PI * 2);
      g.fill();
    }
    box(g, lit ? "#2c1b12" : "#8a5a44", 74, 110, 17, 18);
  },
];

export const PANE_STYLES = rooms.length;

function atlas(paint: (g: G, room: Room, row: number) => void): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = TILE * rooms.length;
  canvas.height = TILE * 2;
  const g = canvas.getContext("2d");
  if (g) {
    for (const row of [0, 1]) {
      rooms.forEach((room, i) => {
        g.save();
        g.beginPath();
        g.rect(i * TILE, row * TILE, TILE, TILE);
        g.clip();
        g.translate(i * TILE, row * TILE);
        paint(g, room, row);
        g.restore();
      });
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** The rooms by day, and what glows in them at night. */
export function paneTextures() {
  return {
    map: atlas((g, room) => room(g, false)),
    emissiveMap: atlas((g, room, row) => (row ? box(g, "#050506", 0, 0, TILE, TILE) : room(g, true))),
  };
}

/** Where a room sits in the atlas. */
export function paneRect(style: number, lit: boolean): UvRect {
  const u = (style % rooms.length) / rooms.length;
  const top = lit ? 1 : 0.5;
  const inset = 1 / (TILE * rooms.length);
  return [u + inset, top - inset * 4, u + 1 / rooms.length - inset, top - 0.5 + inset * 4];
}
