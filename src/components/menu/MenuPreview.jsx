import { navLinks } from "../../data/navLinks";

// Right-hand panel. All pages are stacked; only the active one is visible.
export default function MenuPreview({ activeIndex }) {
  return (
    <aside className="menu-fade relative hidden h-[min(60vh,520px)] min-h-[22rem] md:block">
      {navLinks.map(({ to, label, blurb, tags, tint }, index) => {
        const active = index === activeIndex;
        return (
          <div
            key={to}
            style={{ "--tint": tint }}
            className={`absolute inset-0 flex flex-col justify-between rounded-3xl border border-cream/15 bg-white/[0.03] p-8  transition-all duration-700 ease-out ${
              active ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
            }`}
          >

            <span className="text-sm uppercase tracking-[0.25em] text-cream/80">
            0{index + 1} — {label}
            </span>
            <div className="flex items-end justify-between gap-4">
          <span
             className="select-none font-display text-[clamp(7rem,14vw,12rem)] italic leading-none text-transparent"
             style={{ WebkitTextStroke: "1.5px var(--tint)" }} >
                0{index + 1}
            </span>
             <span className="pb-4 font-display text-4xl italic" style={{ color: tint }}>
              {label}
            </span>
        </div>

            <div>
              <p className="mb-5 max-w-sm text-lg leading-relaxed text-cream/90">{blurb}</p>
              <ul className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-cream/20 px-4 py-1.5 text-xs uppercase tracking-[0.15em] text-cream/80"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}
    </aside>
  );
}