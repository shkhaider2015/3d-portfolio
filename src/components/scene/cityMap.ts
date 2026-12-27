import { DataTexture, LinearFilter, LinearMipmapLinearFilter } from "three";
import type { Contact, Pool } from "./kit";

/*
 * One texture of the whole city seen from above. Red, green and blue hold the lamplight at
 * night, alpha the soft shade where things meet the ground. Every surface reads it by its
 * position in the world (see `surfaces.ts`), so dozens of lamps cost one texture lookup.
 */

/** World units the map covers, centred on the origin. */
export const CITY_MAP_SPAN = 44;
const SIZE = 1024;
const PX = SIZE / CITY_MAP_SPAN;
const px = (world: number) => (world + CITY_MAP_SPAN / 2) * PX;

function layer(background: string, draw: (g: CanvasRenderingContext2D) => void): Uint8ClampedArray {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  if (!g) return new Uint8ClampedArray(SIZE * SIZE * 4).fill(255);
  g.fillStyle = background;
  g.fillRect(0, 0, SIZE, SIZE);
  draw(g);
  return g.getImageData(0, 0, SIZE, SIZE).data;
}

export function paintCityMap(pools: Pool[], contacts: Contact[]): DataTexture {
  const light = layer("#000", (g) => {
    g.globalCompositeOperation = "lighter";
    for (const { center, radius, color } of pools) {
      const [x, y, r] = [px(center[0]), px(center[1]), radius * PX];
      const fade = g.createRadialGradient(x, y, 0, x, y, r);
      fade.addColorStop(0, color);
      fade.addColorStop(0.25, `color-mix(in srgb, ${color} 62%, #000)`);
      fade.addColorStop(0.6, `color-mix(in srgb, ${color} 18%, #000)`);
      fade.addColorStop(1, "#000");
      g.fillStyle = fade;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });

  const shade = layer("#fff", (g) => {
    g.lineJoin = "round";
    for (const { outline, height } of contacts) {
      g.beginPath();
      outline.forEach(([x, z], i) => (i ? g.lineTo(px(x), px(z)) : g.moveTo(px(x), px(z))));
      g.closePath();
      g.fillStyle = "rgba(0, 0, 0, 0.45)";
      g.fill();
      // Widening strokes add up to a soft edge, darkest against the object.
      const reach = Math.min(0.9, 0.12 + height * 0.3) * PX;
      g.strokeStyle = "rgba(0, 0, 0, 0.1)";
      for (let i = 1; i <= 6; i++) {
        g.lineWidth = (reach * 2 * i) / 6;
        g.stroke();
      }
    }
  });

  const data = new Uint8Array(SIZE * SIZE * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = light[i];
    data[i + 1] = light[i + 1];
    data[i + 2] = light[i + 2];
    data[i + 3] = shade[i];
  }
  const map = new DataTexture(data, SIZE, SIZE);
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}
