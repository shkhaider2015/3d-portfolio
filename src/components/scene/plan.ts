import { bazaar } from "./build/bazaar";
import { beach } from "./build/beach";
import { campus } from "./build/campus";
import { ground } from "./build/ground";
import { offices } from "./build/offices";
import { postOffice } from "./build/postOffice";
import { projects } from "./build/projects";
import { street } from "./build/street";
import { workshops } from "./build/workshops";
import { Kit, type Contact, type Halo, type PlainPart, type Pool } from "./kit";

/**
 * Everything that stands still, by district. Each is drawn as one mesh per surface. Their
 * places here seed their randomness, so add new ones at the end, and to `sequence` in `city.ts`.
 */
const districts = { ground, street, offices, projects, bazaar, campus, workshops, postOffice, beach } satisfies Record<string, (k: Kit) => void>;
export type District = keyof typeof districts;

/** The whole city, in a form that one thread can hand to another. */
export interface Plan {
  parts: Record<District, PlainPart[]>;
  contacts: Contact[];
  pools: Pool[];
  halos: Halo[];
}

/** Builds every district. This takes a good part of a second, so `city.ts` has a worker do it. */
export function drawUp(): Plan {
  const contacts: Contact[] = [];
  const pools: Pool[] = [];
  const halos: Halo[] = [];
  const parts = Object.entries(districts).map(([name, draw], i) => {
    // Seeded, so the city looks the same on every visit.
    const kit = new Kit(i + 1);
    draw(kit);
    contacts.push(...kit.contacts);
    pools.push(...kit.pools);
    halos.push(...kit.halos);
    return [name, kit.arrays()];
  });
  return { parts: Object.fromEntries(parts), contacts, pools, halos };
}
