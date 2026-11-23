const MIN_ITEMS = 8; // short lists are repeated until the row is full
const FADE = "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)";

// One row of skill pills that keeps moving sideways.
export default function SkillMarquee({ items, reverse = false, seconds = 30 }) {
  const repeats = Math.ceil(MIN_ITEMS / items.length);
  const row = Array.from({ length: repeats }, () => items).flat();

  return (
    <div
      className={`marquee overflow-hidden ${reverse ? "marquee-reverse" : ""}`}
      style={{ "--marquee-time": `${seconds}s`, maskImage: FADE, WebkitMaskImage: FADE }}
    >
      <div className="marquee-track">
        {/* the row is shown twice, so the loop has no gap */}
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 gap-4 pr-4">
            {row.map(({ name, Icon, tint }, i) => (
              <li
                key={`${name}-${i}`}
                className="flex items-center gap-3 rounded-full border border-cream/20 px-6 py-3 text-lg text-cream/90"
              >
                <Icon className="text-2xl" style={{ color: tint }} />
                {name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}