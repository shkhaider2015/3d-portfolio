import { CanvasTexture, SRGBColorSpace } from "three";
import { getProject } from "@/data/projects";
import { sectionById } from "@/data/sections";
import { services } from "@/data/services";
import { skillGroups } from "@/data/skills";
import type { UvRect } from "./kit";

/*
 * Everything printed or painted in the city: shop signs, posters, the app on the phone
 * tower, truck art. All of it shares one texture atlas, so it draws in one or two calls.
 *
 * Painters work in hundredths of a world unit: a sign 1.9 units wide is 190 across.
 * Names come from `src/data`, so signs follow the content.
 */

type G = CanvasRenderingContext2D;
interface Print {
  /** Size in world units. */
  w: number;
  h: number;
  paint: (g: G, w: number, h: number) => void;
}

/** The site's display font (Space Grotesk), under the family name next/font gave it. */
export function displayFont(): string {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-space-grotesk").trim();
  return family ? `${family}, sans-serif` : "sans-serif";
}

const cream = "#f8f0de";
const ink = "#1c1d2b";

function rect(g: G, color: string, x: number, y: number, w: number, h: number, round = 0) {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, round);
  g.fill();
}

function disc(g: G, color: string, x: number, y: number, r: number) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

/** One line of text, shrunk to fit `fit` if it is too long. `y` is its middle. */
function text(g: G, value: string, x: number, y: number, size: number, color: string, { fit = Infinity, align = "center", weight = 700 }: { fit?: number; align?: CanvasTextAlign; weight?: number } = {}) {
  g.font = `${weight} ${size}px ${displayFont()}`;
  const width = g.measureText(value).width;
  if (width > fit) g.font = `${weight} ${(size * fit) / width}px ${displayFont()}`;
  g.textAlign = align;
  g.textBaseline = "middle";
  g.fillStyle = color;
  g.fillText(value, x, y + size * 0.04);
}

/** A painted flower, the way truck artists do them. */
function flower(g: G, x: number, y: number, r: number, petal: string, heart = "#ffd166") {
  for (let i = 0; i < 6; i++) disc(g, petal, x + Math.cos((i * Math.PI) / 3) * r * 0.58, y + Math.sin((i * Math.PI) / 3) * r * 0.58, r * 0.42);
  disc(g, heart, x, y, r * 0.34);
}

/** A row of little triangles along a border. */
function teeth(g: G, color: string, x: number, y: number, w: number, step: number, height: number) {
  g.fillStyle = color;
  const n = Math.round(w / step);
  for (let i = 0; i < n; i++) {
    g.beginPath();
    g.moveTo(x + (i * w) / n, y);
    g.lineTo(x + ((i + 0.5) * w) / n, y + height);
    g.lineTo(x + ((i + 1) * w) / n, y);
    g.fill();
  }
}

const shopSign = (name: string, back: string, trim: string): Print => ({
  w: 2.2,
  h: 0.42,
  paint: (g, w, h) => {
    rect(g, back, 0, 0, w, h);
    g.strokeStyle = trim;
    g.lineWidth = 2;
    g.strokeRect(3, 3, w - 6, h - 6);
    flower(g, 15, h / 2, 9, trim, cream);
    flower(g, w - 15, h / 2, 9, trim, cream);
    text(g, name, w / 2, h / 2, 25, cream, { fit: w - 58 });
  },
});

const fascia = (name: string, back: string): Print => ({
  w: 2,
  h: 0.4,
  paint: (g, w, h) => {
    rect(g, back, 0, 0, w, h);
    rect(g, "rgba(0,0,0,0.25)", 0, h - 6, w, 6);
    rect(g, cream, 0, h - 8, w, 2);
    text(g, name, w / 2, h / 2 - 3, 22, cream, { fit: w - 16 });
  },
});

const poster = (back: string, art: (g: G, w: number, h: number) => void, title: string): Print => ({
  w: 0.62,
  h: 0.9,
  paint: (g, w, h) => {
    rect(g, back, 0, 0, w, h);
    art(g, w, h);
    text(g, title, w / 2, h - 11, 12, cream, { fit: w - 8 });
  },
});

const rug = (field: string, border: string, motif: string): Print => ({
  w: 0.9,
  h: 1.3,
  paint: (g, w, h) => {
    rect(g, border, 0, 0, w, h);
    for (let y = 5; y < h; y += 8) for (const x of [5, w - 5]) disc(g, motif, x, y, 2.2);
    rect(g, cream, 9, 9, w - 18, h - 18);
    rect(g, field, 11, 11, w - 22, h - 22);
    for (let i = 0; i < 3; i++) {
      const y = h * (0.27 + i * 0.23);
      for (const [r, c] of [[17, motif], [12, border], [7, cream], [3.5, field]] as const) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(w / 2 - r * 1.3, y);
        g.lineTo(w / 2, y - r * 0.8);
        g.lineTo(w / 2 + r * 1.3, y);
        g.lineTo(w / 2, y + r * 0.8);
        g.fill();
      }
    }
  },
});

/** A green road sign: two places with arrows. */
const roadSign = (left: string, right: string): Print => ({
  w: 2.4,
  h: 0.62,
  paint: (g, w, h) => {
    rect(g, cream, 0, 0, w, h, 5);
    rect(g, "#0f6b43", 2.5, 2.5, w - 5, h - 5, 4);
    rect(g, cream, w / 2 - 0.8, 8, 1.6, h - 16);
    g.strokeStyle = cream;
    g.lineWidth = 3.4;
    for (const [x, dir] of [[14, -1], [w - 14, 1]]) {
      g.beginPath();
      g.moveTo(x - dir * 5, h / 2 - 7);
      g.lineTo(x + dir * 3, h / 2);
      g.lineTo(x - dir * 5, h / 2 + 7);
      g.stroke();
    }
    text(g, left, 68, h / 2, 17, cream, { fit: 86 });
    text(g, right, w - 68, h / 2, 17, cream, { fit: 86 });
  },
});

const title = (id: string) => getProject(id)?.title ?? "";
const stallColors: [string, string][] = [
  ["#a3222d", "#ffd166"],
  ["#1f5f8b", "#f4a261"],
  ["#1d7a6e", "#ffd166"],
  ["#8a3b12", "#ffe29a"],
  ["#2c4a7a", "#e9c46a"],
  ["#9c2d63", "#ffd166"],
];

export const prints = {
  ...(Object.fromEntries(skillGroups.map((s, i) => [`stall-${i}`, shopSign(s.name, ...stallColors[i % stallColors.length])])) as Record<`stall-${number}`, Print>),
  ...(Object.fromEntries(services.map((s, i) => [`shop-${i}`, fascia(s.title, ["#b32734", "#1d7a6e", "#b5822a", "#2f5f86"][i % 4])])) as Record<`shop-${number}`, Print>),

  "post-office": {
    w: 2.7,
    h: 0.36,
    paint: (g, w, h) => {
      rect(g, "#f1e6cf", 0, 0, w, h);
      rect(g, "#8f1f1b", 2, 2, w - 4, h - 4);
      text(g, "POST OFFICE", w / 2, h / 2, 25, "#ffe9b8", { fit: w - 24 });
    },
  },
  letters: {
    w: 0.4,
    h: 0.16,
    paint: (g, w, h) => {
      rect(g, cream, 0, 0, w, h, 2);
      text(g, "LETTERS", w / 2, h / 2, 9, "#8f1f1b", { fit: w - 5 });
    },
  },
  phone: {
    w: 0.9,
    h: 0.24,
    paint: (g, w, h) => {
      rect(g, "#17324d", 0, 0, w, h);
      text(g, "PCO · PHONE", w / 2, h / 2, 13, "#ffe29a", { fit: w - 8 });
    },
  },
  parcel: {
    w: 0.3,
    h: 0.2,
    paint: (g, w, h) => {
      rect(g, "#fbf6ea", 0, 0, w, h);
      for (let i = 0; i < 9; i++) rect(g, ink, 3 + i * 1.7, 11, i % 3 ? 0.7 : 1.1, 6);
      for (const y of [3.5, 6.5]) rect(g, "#8a8f98", 3, y, 15, 1.2);
      rect(g, "#c0473a", w - 9, 3, 6, 7);
    },
  },

  marquee: {
    w: 3.5,
    h: 0.62,
    paint: (g, w, h) => {
      rect(g, "#fff3d6", 0, 0, w, h);
      for (const y of [0.36, 0.68, 0.98]) rect(g, "rgba(90,60,20,0.35)", 0, h * y, w, 1);
      text(g, "NOW SHOWING", w / 2, h * 0.2, 13, "#a3222d", { fit: w - 30 });
      text(g, title("runofshow").toUpperCase(), w / 2, h * 0.65, 32, ink, { fit: w - 24 });
    },
  },
  blade: {
    w: 0.42,
    h: 1.8,
    paint: (g, w, h) => {
      rect(g, "#8f1f2b", 0, 0, w, h, 6);
      g.strokeStyle = "#ffd166";
      g.lineWidth = 2.4;
      g.strokeRect(4, 4, w - 8, h - 8);
      [..."SHOW"].forEach((c, i) => text(g, c, w / 2, 27 + i * 42, 33, "#ffe9b8"));
    },
  },
  "poster-0": poster(
    "#1f2f57",
    (g, w) => {
      disc(g, "#ffd166", w / 2, 34, 20);
      disc(g, "#1f2f57", w / 2 + 8, 29, 17);
      for (let i = 0; i < 5; i++) rect(g, "#e76f9a", 6 + i * 11, 74 - i * 5, 7, 6 + i * 5);
    },
    "NIGHT ONE",
  ),
  "poster-1": poster(
    "#a3222d",
    (g, w) => {
      g.fillStyle = "#ffd166";
      for (let i = 0; i < 12; i++) {
        g.beginPath();
        g.moveTo(w / 2, 40);
        g.arc(w / 2, 40, 46, (i * Math.PI) / 6, (i * Math.PI) / 6 + 0.26);
        g.fill();
      }
      disc(g, cream, w / 2, 40, 15);
    },
    "ENCORE",
  ),
  "poster-2": poster(
    "#1d7a6e",
    (g, w) => {
      rect(g, cream, w / 2 - 6, 12, 12, 30, 6);
      rect(g, "#16302e", w / 2 - 1.5, 42, 3, 22);
      rect(g, "#16302e", w / 2 - 11, 62, 22, 3);
      for (let i = 0; i < 4; i++) rect(g, "#1d7a6e", w / 2 - 6, 17 + i * 5, 12, 1.4);
    },
    "OPEN MIC",
  ),
  "poster-3": poster(
    "#5b3b8c",
    (g, w) => {
      disc(g, "#22163a", w / 2, 38, 26);
      for (const r of [21, 16, 11]) {
        g.strokeStyle = "rgba(255,255,255,0.22)";
        g.lineWidth = 0.8;
        g.beginPath();
        g.arc(w / 2, 38, r, 0, Math.PI * 2);
        g.stroke();
      }
      disc(g, "#f4a261", w / 2, 38, 8);
      disc(g, "#22163a", w / 2, 38, 1.6);
    },
    "LIVE SET",
  ),

  /** The running order, as the app shows it. */
  app: {
    w: 2,
    h: 4.7,
    paint: (g, w, h) => {
      const sky = g.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#d9f7e4");
      sky.addColorStop(1, "#eefaf2");
      g.fillStyle = sky;
      g.fillRect(0, 0, w, h);
      text(g, "9:41", 24, 15, 11, ink);
      for (let i = 0; i < 3; i++) rect(g, ink, w - 40 + i * 6, 17 - i * 2.4, 4, 4 + i * 2.4, 1);
      rect(g, ink, w - 20, 10, 12, 7, 2);
      rect(g, "#2f9a5c", 0, 30, w, 66);
      text(g, "Run of Show", 14, 53, 22, "#ffffff", { align: "left", fit: w - 28 });
      text(g, "Main stage · 6 cues", 14, 76, 12, "#d6f5e2", { align: "left", weight: 500 });
      const cues = [
        ["18:00", "Doors", "#e9c46a"],
        ["18:30", "Sound check", "#e76f9a"],
        ["19:00", "Opening", "#457b9d"],
        ["19:45", "Live band", "#8e6cc4"],
        ["20:30", "Awards", "#f4a261"],
        ["21:15", "Encore", "#e63946"],
      ];
      cues.forEach(([time, cue, color], i) => {
        const y = 108 + i * 49;
        rect(g, i === 2 ? "#ffffff" : "#f7fcf9", 9, y, w - 18, 42, 7);
        rect(g, color, 9, y, 5, 42, 2);
        text(g, time, 22, y + 14, 11, "#5f7a6b", { align: "left", weight: 500 });
        text(g, cue, 22, y + 29, 15, ink, { align: "left" });
        disc(g, i < 2 ? "#2f9a5c" : "#d5e6dc", w - 27, y + 21, 7);
        if (i < 2) {
          g.strokeStyle = "#fff";
          g.lineWidth = 1.8;
          g.beginPath();
          g.moveTo(w - 30, y + 21);
          g.lineTo(w - 28, y + 24);
          g.lineTo(w - 23.5, y + 18);
          g.stroke();
        }
      });
      rect(g, "#d5e6dc", 14, h - 54, w - 28, 6, 3);
      rect(g, "#2f9a5c", 14, h - 54, (w - 28) * 0.42, 6, 3);
      for (let i = 0; i < 4; i++) disc(g, i === 1 ? "#2f9a5c" : "#a9c4b5", 28 + i * 48, h - 27, 7);
      rect(g, ink, w / 2 - 24, h - 9, 48, 3, 1.5);
    },
  },
  calendar: {
    w: 2.8,
    h: 1.5,
    paint: (g, w, h) => {
      rect(g, "#fbf7ee", 0, 0, w, h);
      rect(g, "#e63946", 0, 0, w, 32);
      text(g, title("hey-planner"), 12, 16.5, 21, "#ffffff", { align: "left" });
      const [cw, ch] = [(w - 12) / 7, (h - 40) / 5];
      const events: Record<number, string> = { 2: "#2a9d8f", 3: "#2a9d8f", 9: "#f4a261", 12: "#457b9d", 13: "#457b9d", 14: "#457b9d", 18: "#e76f9a", 23: "#2a9d8f", 25: "#8e6cc4", 26: "#8e6cc4", 30: "#f4a261" };
      for (let i = 0; i < 35; i++) {
        const [x, y] = [6 + (i % 7) * cw, 36 + Math.floor(i / 7) * ch];
        rect(g, i % 7 > 4 ? "#efe6d2" : "#ffffff", x + 0.8, y + 0.8, cw - 1.6, ch - 1.6, 1.5);
        if (i < 31) text(g, String(i + 1), x + 4, y + 7, 8, "#5b6072", { align: "left" });
        if (events[i]) rect(g, events[i], x + 3, y + 13, cw - 6, 5.4, 1.5);
      }
    },
  },
  karachi: {
    w: 2.7,
    h: 1.05,
    paint: (g, w, h) => {
      const dusk = g.createLinearGradient(0, 0, 0, h);
      dusk.addColorStop(0, "#d92f3d");
      dusk.addColorStop(1, "#f08a3c");
      g.fillStyle = dusk;
      g.fillRect(0, 0, w, h);
      disc(g, "#ffd98a", w * 0.78, h * 0.62, 25);
      g.fillStyle = "#7a1b2b";
      for (const [x, bw, bh] of [[0, 22, 26], [20, 16, 40], [38, 26, 20], [66, 14, 34], [82, 30, 16], [114, 18, 30], [134, 24, 18], [160, 14, 44], [176, 28, 22], [206, 18, 34], [226, 30, 18], [252, 20, 28]]) g.fillRect(x, h - bh, bw, bh);
      text(g, "KARACHI", 13, 32, 42, cream, { align: "left" });
      text(g, "City of Lights", 14, 60, 18, "#ffe3a8", { align: "left", weight: 500 });
    },
  },
  studio: {
    w: 2.5,
    h: 0.6,
    paint: (g, w, h) => {
      rect(g, "#f2b632", 0, 0, w, h);
      g.fillStyle = ink;
      for (let x = -h; x < w; x += 16) {
        for (const y of [0, h - 7]) {
          g.beginPath();
          g.moveTo(x, y + 7);
          g.lineTo(x + 7, y);
          g.lineTo(x + 15, y);
          g.lineTo(x + 8, y + 7);
          g.fill();
        }
      }
      text(g, title("stunt-listing").toUpperCase(), w / 2, h / 2, 30, ink, { fit: w - 18 });
    },
  },
  clapper: {
    w: 1,
    h: 0.9,
    paint: (g, w, h) => {
      rect(g, "#20222e", 0, 0, w, h);
      g.fillStyle = cream;
      for (let i = 0; i < 5; i++) {
        g.beginPath();
        g.moveTo(i * 22 + 2, 20);
        g.lineTo(i * 22 + 13, 2);
        g.lineTo(i * 22 + 23, 2);
        g.lineTo(i * 22 + 12, 20);
        g.fill();
      }
      for (const y of [40, 62]) rect(g, "rgba(255,255,255,0.55)", 6, y, w - 12, 1);
      text(g, "SCENE", 8, 31, 9, cream, { align: "left" });
      text(g, "4", 62, 31, 13, cream);
      text(g, "TAKE", 8, 52, 9, cream, { align: "left" });
      text(g, "2", 62, 52, 13, cream);
      text(g, "ACTION", w / 2, 76, 16, "#ffd166");
    },
  },
  bandit: {
    w: 2.3,
    h: 0.46,
    paint: (g, w, h) => {
      rect(g, "#2a1645", 0, 0, w, h, 6);
      g.strokeStyle = "#ff7ac0";
      g.lineWidth = 2.4;
      g.beginPath();
      g.roundRect(4, 4, w - 8, h - 8, 5);
      g.stroke();
      text(g, title("bandit-booking").toUpperCase(), w / 2, h / 2, 25, "#ffd6f0", { fit: w - 26 });
    },
  },
  live: {
    w: 0.95,
    h: 0.36,
    paint: (g, w, h) => {
      rect(g, "#c81e3a", 0, 0, w, h, 6);
      disc(g, "#ffffff", 16, h / 2, 6);
      text(g, "LIVE", 57, h / 2, 24, "#ffffff");
    },
  },
  minglee: {
    w: 2,
    h: 0.52,
    paint: (g, w, h) => {
      rect(g, "#fff6fa", 0, 0, w, h, 24);
      text(g, title("minglee").toLowerCase(), w / 2 + 15, h / 2 - 2, 34, "#d63d78");
      rect(g, "#d63d78", 15, 13, 27, 20, 8);
      g.beginPath();
      g.moveTo(20, 30);
      g.lineTo(20, 41);
      g.lineTo(30, 32);
      g.fill();
      for (let i = 0; i < 3; i++) disc(g, "#ffffff", 22 + i * 6.6, 23, 2.2);
    },
  },
  gigoshift: {
    w: 2.4,
    h: 0.5,
    paint: (g, w, h) => {
      rect(g, "#1f2f57", 0, 0, w, h);
      rect(g, "#f2b632", 0, h - 6, w, 6);
      text(g, title("gigoshift"), w / 2, h / 2 - 2, 31, "#ffffff", { fit: w - 20 });
    },
  },
  "hello-aya": {
    w: 1.9,
    h: 0.36,
    paint: (g, w, h) => {
      rect(g, "#5a2a17", 0, 0, w, h, 3);
      text(g, title("hello-aya"), w / 2, h / 2, 24, "#ffe0b0", { fit: w - 16 });
    },
  },
  "sky-electric": {
    w: 1.9,
    h: 0.36,
    paint: (g, w, h) => {
      rect(g, "#0574bc", 0, 0, w, h, 3);
      text(g, title("sky-electric"), w / 2, h / 2, 23, "#ffffff", { fit: w - 16 });
    },
  },
  freelance: {
    w: 1.9,
    h: 0.36,
    paint: (g, w, h) => {
      rect(g, "#20313f", 0, 0, w, h);
      text(g, "Freelance Studio", w / 2, h / 2, 20, "#ffd9b8", { fit: w - 16 });
    },
  },
  solar: {
    w: 1.6,
    h: 1,
    paint: (g, w, h) => {
      const sheen = g.createLinearGradient(0, 0, w, h);
      sheen.addColorStop(0, "#1f3f7d");
      sheen.addColorStop(0.5, "#17305f");
      sheen.addColorStop(1, "#23488c");
      g.fillStyle = sheen;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(210,225,245,0.55)";
      for (let x = 0; x <= 10; x++) {
        g.lineWidth = x % 5 ? 0.7 : 1.6;
        g.strokeRect(x * 16, 0, 0.01, h);
      }
      g.lineWidth = 0.7;
      for (let y = 0; y <= 6; y++) g.strokeRect(0, (y * h) / 6, w, 0.01);
    },
  },

  chai: {
    w: 2,
    h: 0.44,
    paint: (g, w, h) => {
      rect(g, "#8f1f2b", 0, 0, w, h);
      teeth(g, "#ffd166", 0, 0, w, 10, 5);
      text(g, "KARAK CHAI", w / 2 + 12, h / 2 + 2, 25, "#ffe9b8", { fit: w - 62 });
      rect(g, cream, 16, 17, 20, 15, 4);
      g.strokeStyle = cream;
      g.lineWidth = 2.4;
      g.beginPath();
      g.arc(37, 24, 5, -1.4, 1.4);
      g.stroke();
      rect(g, "#b5703a", 18, 19, 16, 3);
    },
  },
  "rug-0": rug("#8f1f2b", "#1f2f57", "#e9c46a"),
  "rug-1": rug("#1d5c63", "#7a2a22", "#f4a261"),

  /** The mail van's side. */
  mail: {
    w: 1.3,
    h: 0.34,
    paint: (g, w, h) => {
      rect(g, "#b3202a", 0, 0, w, h);
      rect(g, "#ffd166", 0, h - 6, w, 3);
      rect(g, cream, 8, 6, 27, 18, 2);
      g.strokeStyle = "#b3202a";
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(9, 8);
      g.lineTo(21.5, 17);
      g.lineTo(34, 8);
      g.stroke();
      text(g, "MAIL", w / 2 + 18, h / 2 - 2, 23, "#ffe9b8", { fit: w - 52 });
    },
  },

  /** The rickshaw's painted side panel and tailboard. */
  "truck-side": {
    w: 1.1,
    h: 0.36,
    paint: (g, w, h) => {
      rect(g, "#ffd166", 0, 0, w, h);
      rect(g, "#c81e3a", 2, 3, w - 4, h - 6);
      teeth(g, "#2a9d8f", 2, 3, w - 4, 9, 5);
      teeth(g, "#f4a261", 2, h - 3, w - 4, 9, -5);
      flower(g, w / 2, h / 2, 10, cream, "#e63946");
      for (const x of [22, w - 22]) flower(g, x, h / 2, 7.5, "#ffd166", "#2a9d8f");
    },
  },
  "truck-back": {
    w: 1,
    h: 0.6,
    paint: (g, w, h) => {
      rect(g, "#ffd166", 0, 0, w, h);
      rect(g, "#1d5c8a", 3, 3, w - 6, h - 6);
      teeth(g, "#e63946", 3, 3, w - 6, 9.4, 6);
      teeth(g, "#e63946", 3, h - 3, w - 6, 9.4, -6);
      text(g, "KARACHI", w / 2, h / 2, 17, "#ffe9b8", { fit: w - 18 });
      for (const x of [12, w - 12]) for (const y of [15.5, h - 15.5]) flower(g, x, y, 4.6, "#e76f9a");
    },
  },
  /** Painted strip along the top of the rickshaw's windscreen. */
  visor: {
    w: 0.84,
    h: 0.12,
    paint: (g, w, h) => {
      rect(g, "#c81e3a", 0, 0, w, h);
      teeth(g, "#ffd166", 0, h, w, 5.6, -4);
      for (let x = 7; x < w; x += 14) flower(g, x, 4.4, 3.4, "#ffd166", "#2a9d8f");
    },
  },
  plate: {
    w: 0.42,
    h: 0.13,
    paint: (g, w, h) => {
      rect(g, "#f5f2e8", 0, 0, w, h, 1.5);
      text(g, "KHI 2020", w / 2, h / 2, 9, ink, { fit: w - 5 });
    },
  },
  /** White band at the hoist, green field, crescent and star. */
  flag: {
    w: 0.96,
    h: 0.64,
    paint: (g, w, h) => {
      rect(g, "#f7f7f2", 0, 0, w, h);
      rect(g, "#0b5a30", w / 4, 0, (w * 3) / 4, h);
      const [x, y] = [w * 0.625, h / 2];
      disc(g, "#ffffff", x, y, h * 0.3);
      disc(g, "#0b5a30", x + h * 0.075, y - h * 0.065, h * 0.275);
      g.fillStyle = "#ffffff";
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -0.9 + (i * Math.PI) / 5;
        const r = i % 2 ? h * 0.042 : h * 0.105;
        g.lineTo(x + h * 0.13 + Math.cos(a) * r, y - h * 0.115 + Math.sin(a) * r);
      }
      g.fill();
    },
  },
  notice: {
    w: 0.9,
    h: 0.6,
    paint: (g, w, h) => {
      rect(g, "#a9784a", 0, 0, w, h);
      const notes: [string, number, number, number, number][] = [["#fffdf4", 6, 6, 22, 28], ["#ffe29a", 34, 8, 20, 18], ["#d3e7f5", 60, 6, 24, 32], ["#f7cfd9", 33, 31, 21, 22], ["#fffdf4", 7, 38, 20, 15], ["#d9efd2", 60, 42, 22, 12]];
      for (const [c, x, y, nw, nh] of notes) {
        rect(g, c, x, y, nw, nh);
        for (let i = 5; i < nh - 2; i += 4) rect(g, "rgba(30,30,50,0.45)", x + 3, y + i, nw - 7, 1.2);
        disc(g, "#e63946", x + nw / 2, y + 1.5, 1.6);
      }
    },
  },
  "way-north": roadSign(sectionById.experience.place, sectionById.work.place),
  "way-south": roadSign(sectionById.about.place, sectionById.contact.place),
} satisfies Record<string, Print>;

export type PrintName = keyof typeof prints;

/* ---------- Atlas ---------- */

const WIDTH = 2048;
const HEIGHT = 1024;
const MARGIN = 6; // clear pixels around each print, so mipmaps don't mix neighbours

/** Packs the prints into shelves, tallest first, at the largest scale that fits. */
function pack() {
  const names = (Object.keys(prints) as PrintName[]).sort((a, b) => prints[b].h - prints[a].h);
  for (let density = 210; ; density -= 5) {
    const spots = new Map<PrintName, { x: number; y: number; w: number; h: number }>();
    let [x, y, shelf] = [0, 0, 0];
    let fits = true;
    for (const name of names) {
      const w = Math.round(prints[name].w * density) + MARGIN * 2;
      const h = Math.round(prints[name].h * density) + MARGIN * 2;
      if (x + w > WIDTH) [x, y, shelf] = [0, y + shelf, 0];
      if (y + h > HEIGHT) {
        fits = false;
        break;
      }
      spots.set(name, { x: x + MARGIN, y: y + MARGIN, w: w - MARGIN * 2, h: h - MARGIN * 2 });
      x += w;
      shelf = Math.max(shelf, h);
    }
    if (fits) return { density, spots };
  }
}

let packed: ReturnType<typeof pack> | null = null;
const layout = () => (packed ??= pack());

/** Where a print sits in the atlas. */
export function printRect(name: PrintName): UvRect {
  const { x, y, w, h } = layout().spots.get(name)!;
  return [x / WIDTH, 1 - y / HEIGHT, (x + w) / WIDTH, 1 - (y + h) / HEIGHT];
}

let texture: CanvasTexture | null = null;

/** The atlas. Painted straight away, then again once the display font has loaded. */
export function printTexture(): CanvasTexture {
  if (texture) return texture;
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const made = new CanvasTexture(canvas);
  made.colorSpace = SRGBColorSpace;
  made.anisotropy = 8;
  texture = made;

  const paint = () => {
    const g = canvas.getContext("2d");
    if (!g) return;
    const { density, spots } = layout();
    for (const [name, { x, y, w, h }] of spots) {
      const print = prints[name];
      // The print first fills its margin too, so its edges stay clean when seen small.
      for (const bleed of [MARGIN / 2, 0]) {
        g.save();
        g.beginPath();
        g.rect(x - bleed, y - bleed, w + bleed * 2, h + bleed * 2);
        g.clip();
        g.translate(x - bleed, y - bleed);
        g.scale(((w + bleed * 2) / w) * (density / 100), ((h + bleed * 2) / h) * (density / 100));
        print.paint(g, print.w * 100, print.h * 100);
        g.restore();
      }
    }
    made.needsUpdate = true;
  };
  paint();
  void document.fonts.load(`700 24px ${displayFont()}`).then(paint, () => undefined);
  return made;
}
