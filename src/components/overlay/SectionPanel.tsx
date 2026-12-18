"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { sectionById, sections } from "@/data/sections";
import type { SectionId } from "@/data/types";
import { useCityStore } from "@/store/useCityStore";
import { ArrowRightIcon, CloseIcon } from "./Icons";
import { AboutSection } from "./sections/AboutSection";
import { ContactSection } from "./sections/ContactSection";
import { EducationSection } from "./sections/EducationSection";
import { ExperienceSection } from "./sections/ExperienceSection";
import { ServicesSection } from "./sections/ServicesSection";
import { SkillsSection } from "./sections/SkillsSection";
import { WorkPanel } from "./sections/WorkPanel";
import { Eyebrow } from "./ui";

function Body({ id }: { id: SectionId }) {
  const goTo = useCityStore((s) => s.goTo);
  switch (id) {
    case "about":
      return <AboutSection />;
    case "work":
      return <WorkPanel />;
    case "experience":
      return <ExperienceSection />;
    case "skills":
      return <SkillsSection />;
    case "services":
      return (
        <ServicesSection
          contactAction={
            <button
              type="button"
              onClick={() => goTo("contact")}
              className="inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-rickshaw px-4 text-sm font-semibold text-ink-900 hover:bg-rickshaw-light"
            >
              Ride to the Post Office to get in touch <ArrowRightIcon size={16} />
            </button>
          }
        />
      );
    case "education":
      return <EducationSection />;
    case "contact":
      return <ContactSection />;
  }
}

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function SectionPanel() {
  const openSection = useCityStore((s) => s.openSection);
  const projectId = useCityStore((s) => s.projectId);
  const closePanel = useCityStore((s) => s.closePanel);
  const goTo = useCityStore((s) => s.goTo);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  // Move focus into the panel when it opens or changes, and back out when it closes.
  useEffect(() => {
    if (!openSection) {
      returnFocus.current?.focus?.();
      return;
    }
    if (!returnFocus.current && document.activeElement instanceof HTMLElement) {
      returnFocus.current = document.activeElement;
    }
    scrollRef.current?.scrollTo({ top: 0 });
    const heading = panelRef.current?.querySelector<HTMLElement>("[data-panel-title]");
    heading?.focus();
  }, [openSection, projectId]);

  useEffect(() => {
    if (!openSection) returnFocus.current = null;
  }, [openSection]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      closePanel();
      return;
    }
    if (e.key !== "Tab" || !panelRef.current) return;
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current.querySelector("[data-panel-title]"))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const meta = openSection ? sectionById[openSection] : null;
  const nextMeta = openSection
    ? sections[(sections.findIndex((s) => s.id === openSection) + 1) % sections.length]
    : null;

  return (
    <AnimatePresence>
      {meta && nextMeta ? (
        <motion.div
          key="panel"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="panel-title"
          onKeyDown={onKeyDown}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="fixed inset-x-0 bottom-0 z-30 flex max-h-[58vh] flex-col rounded-t-3xl border border-rickshaw/30 bg-ink-800/95 shadow-2xl backdrop-blur-md md:inset-x-auto md:bottom-4 md:right-4 md:top-20 md:max-h-none md:w-[440px] md:rounded-3xl"
        >
          <div className="flex items-start justify-between gap-3 border-b border-cream/10 px-5 pb-3 pt-4">
            <div className="flex flex-col gap-1">
              <Eyebrow color={meta.color}>Stop · {meta.place}</Eyebrow>
              <h2
                id="panel-title"
                data-panel-title
                tabIndex={-1}
                className="font-display text-2xl font-bold text-cream outline-none"
              >
                {meta.label}
              </h2>
            </div>
            <button
              type="button"
              onClick={closePanel}
              aria-label={`Close ${meta.label} and return to the city`}
              className="-mr-2 flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:bg-cream/10 hover:text-cream"
            >
              <CloseIcon size={20} />
            </button>
          </div>
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-5">
            <Body id={meta.id} />
          </div>
          <div className="border-t border-cream/10 px-5 py-3">
            <button
              type="button"
              onClick={() => goTo(nextMeta.id)}
              className="flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-sm font-semibold text-cream hover:bg-cream/10"
            >
              <span>
                <span className="text-muted">Next stop:</span> {nextMeta.label} · {nextMeta.place}
              </span>
              <ArrowRightIcon size={16} />
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
