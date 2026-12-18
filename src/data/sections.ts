import type { SectionId } from "./types";

export interface SectionMeta {
  id: SectionId;
  label: string;
  /** The place in the city where this section lives. */
  place: string;
  color: string;
}

/** Nav order and rickshaw stop order. */
export const sections: SectionMeta[] = [
  { id: "about", label: "About", place: "Sea View", color: "#f4a261" },
  { id: "work", label: "Work", place: "Project District", color: "#ffd166" },
  { id: "experience", label: "Experience", place: "Business District", color: "#6fa8dc" },
  { id: "skills", label: "Skills", place: "Bazaar", color: "#e76f9a" },
  { id: "services", label: "Services", place: "Workshop Row", color: "#2a9d8f" },
  { id: "education", label: "Education", place: "Campus", color: "#a8c66c" },
  { id: "contact", label: "Contact", place: "Post Office", color: "#e63946" },
];

export const sectionById = Object.fromEntries(sections.map((s) => [s.id, s])) as Record<SectionId, SectionMeta>;
