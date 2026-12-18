import { otherIntegrations, skillGroups, skillsIntro } from "@/data/skills";
import { Chip } from "../ui";

const stallColors = ["#e63946", "#f4a261", "#2a9d8f", "#e9c46a", "#457b9d", "#e76f9a"];

export function SkillsSection() {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm leading-relaxed text-cream-soft">{skillsIntro}</p>
      {skillGroups.map((group, i) => (
        <section key={group.id} className="flex flex-col gap-2" aria-labelledby={`skills-${group.id}`}>
          <h3 id={`skills-${group.id}`} className="flex items-center gap-2 font-display text-base font-bold text-cream">
            <span aria-hidden="true" className="h-3 w-3 rounded-sm" style={{ background: stallColors[i % stallColors.length] }} />
            {group.name}
          </h3>
          <ul className="flex flex-wrap gap-2">
            {group.items.map((item) => (
              <li key={item}>
                <Chip>{item}</Chip>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="text-sm text-muted">Other integrations: {otherIntegrations.join(", ")}</p>
    </div>
  );
}
