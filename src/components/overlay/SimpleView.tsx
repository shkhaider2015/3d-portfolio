import { projects } from "@/data/projects";
import { sections } from "@/data/sections";
import type { SectionId } from "@/data/types";
import { AboutSection } from "./sections/AboutSection";
import { ContactSection } from "./sections/ContactSection";
import { EducationSection } from "./sections/EducationSection";
import { ExperienceSection } from "./sections/ExperienceSection";
import { ProjectDetail } from "./sections/ProjectDetail";
import { ServicesSection } from "./sections/ServicesSection";
import { SkillsSection } from "./sections/SkillsSection";
import { ParallaxBackdrop } from "./ParallaxBackdrop";
import { Eyebrow } from "./ui";

function WorkList() {
  return (
    <div className="flex flex-col gap-10">
      {projects.map((p) => (
        <ProjectDetail key={p.id} project={p} />
      ))}
    </div>
  );
}

const bodies: Record<SectionId, React.ReactNode> = {
  about: <AboutSection />,
  work: <WorkList />,
  experience: <ExperienceSection />,
  skills: <SkillsSection />,
  services: (
    <ServicesSection
      contactAction={
        <a
          href="#contact"
          className="inline-flex min-h-11 w-fit items-center rounded-xl bg-rickshaw px-4 text-sm font-semibold text-ink-900"
        >
          Get in touch
        </a>
      }
    />
  ),
  education: <EducationSection />,
  contact: <ContactSection />,
};

/**
 * Every section as one scrolling page. Rendered on the server so crawlers and
 * people without WebGL get all the content. The skyline backdrop, hero and
 * section headings move with scroll-driven CSS (`.parallax-*` in globals.css).
 */
export function SimpleView() {
  return (
    <>
      <ParallaxBackdrop />
      <main id="content" className="relative z-10 mx-auto flex w-full max-w-3xl flex-col gap-16 px-5 pb-24 pt-28">
        <header className="parallax-hero flex flex-col gap-3">
          <Eyebrow color="#ffd166">Karachi · Software Engineer</Eyebrow>
          <h1 className="font-display text-4xl font-bold text-cream sm:text-5xl">Shakeel Haider</h1>
        </header>
        {sections.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`simple-${s.id}`} className="flex scroll-mt-24 flex-col gap-5">
            <div className="parallax-heading relative flex flex-col gap-1 border-b border-cream/10 pb-3">
              <span
                aria-hidden="true"
                className="parallax-ghost pointer-events-none absolute -top-10 right-0 select-none whitespace-nowrap font-display text-6xl font-bold sm:text-8xl"
                style={{ color: s.color }}
              >
                {s.place}
              </span>
              <Eyebrow color={s.color}>{s.place}</Eyebrow>
              <h2 id={`simple-${s.id}`} className="relative font-display text-3xl font-bold text-cream">
                {s.label}
              </h2>
            </div>
            {bodies[s.id]}
          </section>
        ))}
      </main>
    </>
  );
}
