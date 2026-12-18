export type SectionId =
  | "about"
  | "work"
  | "experience"
  | "skills"
  | "services"
  | "education"
  | "contact";

export interface ImageAsset {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface ProjectLinks {
  web?: string;
  playStore?: string;
  appStore?: string;
}

export interface Project {
  id: string;
  number: string;
  title: string;
  /** Not given for the résumé-only projects. */
  role?: string;
  type: string;
  description: string;
  /** The shorter description used on the résumé PDF, where one exists. */
  resumeDescription?: string;
  tech: string[];
  links: ProjectLinks;
  image?: ImageAsset;
}

export interface Job {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  /** Short description from the website timeline. */
  summary?: string;
  /** Achievement bullets from the résumé PDF. */
  highlights: string[];
  current?: boolean;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  description: string;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  issued: string;
  description: string;
  url?: string;
}

export interface SkillGroup {
  id: string;
  name: string;
  items: string[];
}

export interface Service {
  id: string;
  number: string;
  title: string;
  icon: ImageAsset;
}

export interface Stat {
  value: string;
  label: string;
}
