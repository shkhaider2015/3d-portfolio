import { paintCityMap } from "./cityMap";
import { toGeometry, type Halo, type Part } from "./kit";
import type { District, Plan } from "./plan";
import { setCityMap } from "./surfaces";

/*
 * What to draw first. The camera looks from the south-east, so the nearest districts lead, then
 * the ground they stand on, then all that lies beyond: what is hidden never gets shaded.
 */
const sequence = ["postOffice", "workshops", "campus", "beach", "projects", "bazaar", "offices", "street", "ground", "horizon", "sea", "sky"] as const satisfies readonly (District | "horizon" | "sea" | "sky")[];
export const drawOrder = (what: (typeof sequence)[number]) => 1 + sequence.indexOf(what);

export interface City {
  parts: Record<District, Part[]>;
  halos: Halo[];
}

/** Has a worker build the districts while the main thread sets up everything else. */
function layOut(): Promise<Plan> {
  return new Promise<Plan>((resolve, reject) => {
    const worker = new Worker(new URL("./city.worker.ts", import.meta.url));
    worker.onmessage = ({ data }: MessageEvent<Plan>) => resolve(data);
    worker.onerror = reject;
  }).catch(async () => (await import("./plan")).drawUp()); // no workers here: build it on the spot
}

async function build(): Promise<City> {
  const { parts, contacts, pools, halos } = await layOut();
  setCityMap(paintCityMap(pools, contacts));
  const meshes = Object.entries(parts).map(([district, list]) => [district, list.map((p) => ({ surface: p.surface, geometry: toGeometry(p) }))]);
  return { parts: Object.fromEntries(meshes), halos };
}

let city: Promise<City> | null = null;

/** The scenery, built once per page load, while the loader is still up. */
export const getCity = () => (city ??= build());
