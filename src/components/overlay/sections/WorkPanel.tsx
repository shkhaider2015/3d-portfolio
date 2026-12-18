"use client";

import Image from "next/image";
import { getProject, projects } from "@/data/projects";
import { useCityStore } from "@/store/useCityStore";
import { ArrowLeftIcon, ArrowRightIcon } from "../Icons";
import { ProjectDetail } from "./ProjectDetail";

/** Work section inside the 3D panel: a project list, or one project with previous/next. */
export function WorkPanel() {
  const projectId = useCityStore((s) => s.projectId);
  const showProject = useCityStore((s) => s.showProject);
  const project = getProject(projectId);

  if (project) {
    const i = projects.findIndex((p) => p.id === project.id);
    const prev = projects[(i - 1 + projects.length) % projects.length];
    const next = projects[(i + 1) % projects.length];
    return (
      <div className="flex flex-col gap-5">
        <button
          type="button"
          onClick={() => showProject(null)}
          className="inline-flex min-h-11 w-fit items-center gap-2 text-sm font-semibold text-muted hover:text-cream"
        >
          <ArrowLeftIcon size={16} /> All projects
        </button>
        <ProjectDetail project={project} />
        <nav aria-label="More projects" className="flex justify-between gap-2 border-t border-cream/10 pt-3">
          <button
            type="button"
            onClick={() => showProject(prev.id)}
            className="inline-flex min-h-11 items-center gap-2 text-left text-sm text-muted hover:text-cream"
          >
            <ArrowLeftIcon size={16} /> {prev.number} {prev.title}
          </button>
          <button
            type="button"
            onClick={() => showProject(next.id)}
            className="inline-flex min-h-11 items-center gap-2 text-right text-sm text-muted hover:text-cream"
          >
            {next.number} {next.title} <ArrowRightIcon size={16} />
          </button>
        </nav>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm leading-relaxed text-cream-soft">
        Every building in the Project District is something I helped build. Pick one here or tap it in the city.
      </p>
      <ul className="flex flex-col gap-2">
        {projects.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => showProject(p.id)}
              className="flex w-full items-center gap-3 rounded-2xl bg-ink-700/70 p-3 text-left hover:bg-ink-600"
            >
              {p.image ? (
                <Image
                  src={p.image.src}
                  width={96}
                  height={56}
                  alt=""
                  className="h-14 w-24 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex h-14 w-24 shrink-0 items-center justify-center rounded-lg bg-ink-600 font-display text-lg font-bold text-muted"
                >
                  {p.number}
                </span>
              )}
              <span className="flex min-w-0 flex-col">
                <span className="font-display text-base font-bold text-cream">
                  <span className="text-muted">{p.number}</span> {p.title}
                </span>
                <span className="truncate text-xs text-muted">{p.role ?? p.type}</span>
              </span>
              <ArrowRightIcon size={16} className="ml-auto shrink-0 text-muted" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
