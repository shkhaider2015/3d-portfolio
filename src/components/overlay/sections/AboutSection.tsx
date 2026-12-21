import Image from "next/image";
import { contact, profile, stats } from "@/data/profile";
import { DownloadIcon, MailIcon, socialIcon } from "../Icons";
import { SubHeading } from "../ui";

export function AboutSection() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Image
          src={profile.photo.src}
          width={96}
          height={96}
          alt={profile.photo.alt}
          // Above the fold in Simple view and in the first panel: the page's LCP image.
          loading="eager"
          fetchPriority="high"
          className="h-24 w-24 shrink-0 rounded-full object-cover ring-2 ring-sand"
        />
        <div className="flex flex-col gap-1">
          <p className="font-display text-2xl font-bold leading-tight text-cream">{profile.name}</p>
          <p className="text-sm font-semibold text-sand">{profile.heroRole}</p>
          <p className="text-sm text-muted">
            {profile.jobTitle} at {profile.employer} · {profile.location}
          </p>
        </div>
      </div>

      <p className="text-[15px] leading-relaxed text-cream-soft">{profile.homeDescription}</p>
      <p className="font-display text-base font-semibold text-rickshaw">{profile.cta}</p>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="Key numbers">
        {stats.map((s) => (
          <li key={s.label} className="rounded-xl bg-ink-700/70 p-3">
            <p className="font-display text-xl font-bold text-cream">{s.value}</p>
            <p className="text-xs leading-snug text-muted">{s.label}</p>
          </li>
        ))}
      </ul>

      <section className="flex flex-col gap-2" aria-labelledby="about-summary">
        <SubHeading id="about-summary">Summary</SubHeading>
        <p className="text-sm leading-relaxed text-cream-soft">{profile.summary}</p>
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="about-story">
        <SubHeading id="about-story">My story</SubHeading>
        <p className="text-sm leading-relaxed text-cream-soft">{profile.aboutIntro}</p>
        {profile.aboutExperience.map((para) => (
          <p key={para.slice(0, 24)} className="text-sm leading-relaxed text-cream-soft">
            {para}
          </p>
        ))}
      </section>

      <div className="flex flex-wrap gap-2">
        <a
          href={`mailto:${contact.email}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-rickshaw px-4 text-sm font-semibold text-ink-900 hover:bg-rickshaw-light"
        >
          <MailIcon size={16} /> Email me
        </a>
        <a
          href={profile.resumeUrl}
          download
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-cream/25 px-4 text-sm font-semibold text-cream hover:bg-cream/5"
        >
          <DownloadIcon size={16} /> Résumé (PDF)
        </a>
        {contact.socials.map((s) => {
          const Icon = socialIcon[s.id];
          return (
            <a
              key={s.id}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${s.label} (opens in a new tab)`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-cream/25 text-cream hover:bg-cream/5"
            >
              <Icon size={18} />
            </a>
          );
        })}
      </div>
    </div>
  );
}
