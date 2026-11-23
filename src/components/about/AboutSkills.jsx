import SkillMarquee from "./SkillMarquee";
import { skillGroups } from "../../data/skills";

// Skills grouped by area, each group as a moving row.
export default function AboutSkills() {
  return (
    <section className="border-t border-cream/15 py-16 md:py-24">
      <p
        data-reveal
        className="mb-10 px-6 text-xs uppercase tracking-[0.25em] text-cream/50 md:px-10"
      >
        Skills
      </p>
      <div className="space-y-12">
        {skillGroups.map((group, i) => (
          <div key={group.group} data-reveal>
            <h3 className="mb-5 px-6 font-display text-2xl italic md:px-10 md:text-3xl">
              {group.group}
            </h3>
            <SkillMarquee items={group.items} reverse={i % 2 === 1} seconds={26 + i * 6} />
          </div>
        ))}
      </div>
    </section>
  );
}