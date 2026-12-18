import { experienceIntro, freelance, jobs } from "@/data/experience";

export function ExperienceSection() {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm leading-relaxed text-cream-soft">{experienceIntro}</p>
      <ol className="relative flex flex-col gap-6 border-l-2 border-ink-600 pl-6">
        {jobs.map((job) => (
          <li key={job.id} className="relative flex flex-col gap-2">
            <span
              aria-hidden="true"
              className={`absolute -left-[33px] top-1.5 h-4 w-4 rounded-full border-2 ${
                job.current ? "border-rickshaw bg-rickshaw" : "border-sky bg-ink-900"
              }`}
            />
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              {job.period} · {job.location}
            </p>
            <h3 className="font-display text-lg font-bold text-cream">
              {job.role} <span className="text-sky">· {job.company}</span>
              {job.current ? (
                <span className="ml-2 rounded-full bg-rickshaw px-2 py-0.5 align-middle text-[11px] font-semibold text-ink-900">
                  Current
                </span>
              ) : null}
            </h3>
            {job.summary ? <p className="text-sm leading-relaxed text-cream-soft">{job.summary}</p> : null}
            {job.highlights.length > 0 ? (
              <ul className="flex list-disc flex-col gap-1.5 pl-4 text-sm leading-relaxed text-cream-soft marker:text-sky">
                {job.highlights.map((h) => (
                  <li key={h.slice(0, 32)}>{h}</li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ol>
      <p className="rounded-xl bg-ink-700/60 p-3 text-sm text-cream-soft">
        Alongside these roles: <strong className="text-cream">{freelance.role}</strong>, {freelance.period}.
      </p>
    </div>
  );
}
