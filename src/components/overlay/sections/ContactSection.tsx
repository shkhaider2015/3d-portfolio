import { contact, profile } from "@/data/profile";
import { ChatIcon, DownloadIcon, MailIcon, PhoneIcon, PinIcon, socialIcon } from "../Icons";

const rowClass =
  "flex min-h-14 items-center gap-3 rounded-2xl bg-ink-700/70 px-4 py-3 text-cream hover:bg-ink-600";

export function ContactSection() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="font-display text-xl font-bold text-cream">{contact.subtitle}</p>
        <p className="text-sm leading-relaxed text-cream-soft">{contact.description}</p>
      </div>
      <ul className="flex flex-col gap-2">
        <li>
          <a href={`mailto:${contact.email}`} className={rowClass}>
            <MailIcon size={20} className="text-rickshaw" />
            <span className="flex flex-col">
              <span className="text-xs text-muted">Email</span>
              <span className="text-sm font-semibold">{contact.email}</span>
            </span>
          </a>
        </li>
        <li>
          <a href={contact.phoneHref} className={rowClass}>
            <PhoneIcon size={20} className="text-rickshaw" />
            <span className="flex flex-col">
              <span className="text-xs text-muted">Phone</span>
              <span className="text-sm font-semibold">{contact.phone}</span>
            </span>
          </a>
        </li>
        <li>
          <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" className={rowClass}>
            <ChatIcon size={20} className="text-rickshaw" />
            <span className="flex flex-col">
              <span className="text-xs text-muted">WhatsApp</span>
              <span className="text-sm font-semibold">
                Message on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
              </span>
            </span>
          </a>
        </li>
        <li className="flex min-h-14 items-center gap-3 rounded-2xl bg-ink-700/70 px-4 py-3 text-cream">
          <PinIcon size={20} className="text-rickshaw" />
          <span className="flex flex-col">
            <span className="text-xs text-muted">Address</span>
            <span className="text-sm font-semibold">{contact.address}</span>
          </span>
        </li>
      </ul>
      <div className="flex flex-wrap gap-2">
        {contact.socials.map((s) => {
          const Icon = socialIcon[s.id];
          return (
            <a
              key={s.id}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-cream/25 px-4 text-sm font-semibold text-cream hover:bg-cream/5"
            >
              <Icon size={16} /> {s.label}
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          );
        })}
        <a
          href={profile.resumeUrl}
          download
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-truck-red px-4 text-sm font-semibold text-white hover:brightness-110"
        >
          <DownloadIcon size={16} /> Résumé (PDF)
        </a>
      </div>
    </div>
  );
}
