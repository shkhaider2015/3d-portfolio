"use client";

import { profile } from "@/data/profile";
import { sections } from "@/data/sections";
import type { ViewMode } from "@/lib/useViewMode";
import { useCityStore } from "@/store/useCityStore";
import { CubeIcon, DownloadIcon, ListIcon, MoonIcon, SunIcon } from "./Icons";

const pill =
  "inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors";

export function NavBar({ mode, canUse3d }: { mode: ViewMode | null; canUse3d: boolean }) {
  const openSection = useCityStore((s) => s.openSection);
  const destination = useCityStore((s) => s.destination);
  const goTo = useCityStore((s) => s.goTo);
  const theme = useCityStore((s) => s.theme);
  const setTheme = useCityStore((s) => s.setTheme);
  const setPreferSimple = useCityStore((s) => s.setPreferSimple);
  const is3d = mode === "3d";
  const active = destination ?? openSection;

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-rickshaw/20 bg-ink-900/90 backdrop-blur">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-rickshaw focus:px-3 focus:py-2 focus:text-ink-900"
      >
        Skip to content
      </a>
      <div className="flex h-16 items-center gap-3 px-3 sm:px-6">
        <a href={is3d ? undefined : "#about"} className="flex shrink-0 items-center gap-3" aria-label={`${profile.name}, home`}>
          <svg viewBox="0 0 198 198" className="h-10 w-10 shrink-0 fill-rickshaw" aria-hidden="true">
            <rect x="11" y="19" width="77" height="151" />
            <ellipse cx="142" cy="59.5" rx="44" ry="40.5" />
            <path d="M141.5 108L180.038 170.25H102.962L141.5 108Z" />
          </svg>
          <span className="hidden flex-col leading-tight lg:flex">
            <span className="font-display text-[17px] font-bold text-cream">{profile.name}</span>
            <span className="text-xs text-muted">
              {profile.heroRole} · {profile.location.split(",")[0]}
            </span>
          </span>
        </a>

        <nav aria-label="Sections" className="no-scrollbar -mx-1 flex min-w-0 flex-1 gap-1 overflow-x-auto px-1 lg:ml-6">
          {sections.map((s) =>
            is3d ? (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(s.id)}
                aria-current={active === s.id ? "location" : undefined}
                className={`${pill} ${active === s.id ? "bg-rickshaw text-ink-900" : "text-cream hover:bg-cream/10"}`}
              >
                {s.label}
              </button>
            ) : (
              <a key={s.id} href={`#${s.id}`} className={`${pill} text-cream hover:bg-cream/10`}>
                {s.label}
              </a>
            ),
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {is3d ? (
            <button
              type="button"
              onClick={() => setTheme(theme === "dusk" ? "day" : "dusk")}
              aria-label={theme === "dusk" ? "Switch to daytime" : "Switch to dusk"}
              className="hidden h-11 w-11 items-center justify-center rounded-xl border border-cream/20 text-cream hover:bg-cream/10 sm:flex"
            >
              {theme === "dusk" ? <SunIcon size={20} /> : <MoonIcon size={20} />}
            </button>
          ) : null}
          {canUse3d ? (
            <button
              type="button"
              onClick={() => setPreferSimple(is3d)}
              className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-cream/20 px-3 text-sm font-medium text-cream hover:bg-cream/10"
            >
              {is3d ? <ListIcon size={18} /> : <CubeIcon size={18} />}
              {/* Icon-only on phones, but always reachable: Simple view is the accessible fallback. */}
              <span className="sr-only md:not-sr-only">{is3d ? "Simple view" : "3D city"}</span>
            </button>
          ) : null}
          <a
            href={profile.resumeUrl}
            download
            className="flex h-11 items-center gap-2 rounded-xl bg-truck-red px-3 text-sm font-semibold text-white hover:brightness-110 sm:px-4"
          >
            <DownloadIcon size={16} />
            <span className="hidden sm:inline">Résumé</span>
            <span className="sr-only sm:hidden">Download résumé</span>
          </a>
        </div>
      </div>
    </header>
  );
}
