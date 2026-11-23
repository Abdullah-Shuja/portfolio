import { Link } from "react-router-dom";
import { pad } from "../../utils/helpers";
import { stops } from "./galaxyStops";

// Text on top of the galaxy: a label, the counter and the group of the skill in front.
export default function GalaxyInfo({ active }) {
  const skill = stops[active];

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-6 pt-24 md:p-10 md:pt-24">
      <div className="flex items-start justify-between">
        <p className="text-xs uppercase tracking-[0.25em] text-cream/60">What I work with</p>
        <Link
          to="/about"
          className="pointer-events-auto text-xs uppercase tracking-[0.25em] text-cream/80 transition-colors hover:text-gold"
        >
          More about me →
        </Link>
      </div>

      <div className="flex items-end justify-between gap-8">
        <p className="font-display text-6xl italic leading-none md:text-8xl">
          <span key={active} className="galaxy-rise inline-block">
            {pad(active + 1)}
          </span>
          <span className="text-2xl text-cream/40 md:text-3xl"> / {pad(stops.length)}</span>
        </p>
        <p
          key={skill.group}
          className="galaxy-rise text-right text-xs uppercase tracking-[0.25em] text-cream/70 md:text-sm"
        >
          {skill.group}
        </p>
      </div>
    </div>
  );
}