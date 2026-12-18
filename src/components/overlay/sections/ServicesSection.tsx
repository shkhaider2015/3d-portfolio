import Image from "next/image";
import type { ReactNode } from "react";
import { services } from "@/data/services";

export function ServicesSection({ contactAction }: { contactAction?: ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm leading-relaxed text-cream-soft">
        Available for part-time, full-time and contract work in these areas:
      </p>
      <ul className="grid grid-cols-2 gap-3">
        {services.map((s) => (
          <li key={s.id} className="flex flex-col gap-3 rounded-2xl bg-ink-700/70 p-4">
            <div className="flex items-center justify-between">
              <Image src={s.icon.src} width={44} height={44} alt={s.icon.alt} className="h-11 w-11" />
              <span className="font-display text-sm font-bold text-muted">{s.number}</span>
            </div>
            <h3 className="font-display text-base font-bold text-cream">{s.title}</h3>
          </li>
        ))}
      </ul>
      {contactAction}
    </div>
  );
}
