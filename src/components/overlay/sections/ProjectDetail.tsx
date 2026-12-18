import Image from "next/image";
import type { Project } from "@/data/types";
import { Chip, ExternalLink } from "../ui";

export function ProjectDetail({ project, headingLevel = 3 }: { project: Project; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const { links } = project;
  const hasLinks = Boolean(links.web || links.playStore || links.appStore);
  return (
    <article className="flex flex-col gap-4" aria-labelledby={`project-${project.id}`}>
      {project.image ? (
        <Image
          src={project.image.src}
          width={project.image.width}
          height={project.image.height}
          alt={project.image.alt}
          sizes="(max-width: 768px) 100vw, 400px"
          className="h-auto w-full rounded-xl bg-ink-700"
        />
      ) : null}
      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold tracking-wider text-muted">{project.number}</p>
        <Heading id={`project-${project.id}`} className="font-display text-2xl font-bold text-cream">
          {project.title}
        </Heading>
        <p className="text-sm font-semibold text-rickshaw">
          {project.role ? `${project.role} · ` : ""}
          {project.type}
        </p>
      </div>
      <p className="text-sm leading-relaxed text-cream-soft">{project.description}</p>
      {project.resumeDescription ? (
        <div className="rounded-xl bg-ink-700/60 p-3">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">In short</p>
          <p className="text-sm leading-relaxed text-cream-soft">{project.resumeDescription}</p>
        </div>
      ) : null}
      {project.tech.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label="Tech stack">
          {project.tech.map((t) => (
            <li key={t}>
              <Chip>{t}</Chip>
            </li>
          ))}
        </ul>
      ) : null}
      {hasLinks ? (
        <div className="flex flex-wrap gap-2">
          {links.web ? (
            <ExternalLink href={links.web} primary>
              Website
            </ExternalLink>
          ) : null}
          {links.playStore ? <ExternalLink href={links.playStore}>Play Store</ExternalLink> : null}
          {links.appStore ? <ExternalLink href={links.appStore}>App Store</ExternalLink> : null}
        </div>
      ) : null}
    </article>
  );
}
