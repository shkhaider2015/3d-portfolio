import { certifications, certificationsIntro } from "@/data/certifications";
import { education } from "@/data/education";
import { profile } from "@/data/profile";
import { ExternalIcon } from "../Icons";
import { SubHeading } from "../ui";

export function EducationSection() {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm leading-relaxed text-cream-soft">{profile.aboutEducation}</p>
      <ol className="flex flex-col gap-3">
        {education.map((e) => (
          <li key={e.id} className="rounded-2xl bg-ink-700/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{e.period}</p>
            <h3 className="font-display text-base font-bold text-cream">{e.degree}</h3>
            <p className="text-sm font-semibold text-leaf">{e.institution}</p>
            <p className="mt-1 text-sm leading-relaxed text-cream-soft">{e.description}</p>
          </li>
        ))}
      </ol>

      <section className="flex flex-col gap-3" aria-labelledby="certifications">
        <SubHeading id="certifications">Certifications</SubHeading>
        <p className="text-sm leading-relaxed text-cream-soft">{certificationsIntro}</p>
        <ul className="flex flex-col gap-3">
          {certifications.map((c) => (
            <li key={c.id} className="flex flex-col gap-1 rounded-2xl border border-cream/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                {c.issuer} · Issued {c.issued}
              </p>
              <h4 className="font-display text-[15px] font-bold text-cream">{c.title}</h4>
              <p className="text-sm leading-relaxed text-cream-soft">{c.description}</p>
              {c.url ? (
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-semibold text-rickshaw hover:text-rickshaw-light"
                >
                  View certificate <ExternalIcon size={14} />
                  <span className="sr-only">for {c.title} (opens in a new tab)</span>
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
