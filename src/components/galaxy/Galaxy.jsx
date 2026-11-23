import { useRef, useState } from "react";
import { useGalaxyFlight } from "../../hooks/useGalaxyFlight";
import GalaxyCard from "./GalaxyCard";
import GalaxyInfo from "./GalaxyInfo";
import {  stops } from "./galaxyStops";
import { PERSPECTIVE, SCROLL_PER_CARD } from "./galaxyConfig";

const cardSize = {
  width: "var(--card-w)",
  height: "calc(var(--card-w) * 0.85)",
  marginLeft: "calc(var(--card-w) / -2)",
  marginTop: "calc(var(--card-w) * -0.425)",
};

// The fly-through. The outer box is tall (that is the scroll distance), the stage inside sticks to the screen.
function GalaxyFlight() {
  const root = useRef(null);
  const world = useRef(null);
  const { active } = useGalaxyFlight({ root, world, count: stops.length });

  return (
    <section
      ref={root}
      aria-label="Skills"
      className="relative [--stage-h:max(100svh,560px)] [--card-w:64vw] md:[--card-w:min(30vw,380px)]"
      style={{ height: `calc(var(--stage-h) * ${1 + (stops.length - 1) * SCROLL_PER_CARD})` }}
    >
      <div className="sticky top-0 h-[var(--stage-h)] overflow-hidden bg-ink">
        {/* One soft glow per group, cross-faded. No blur filter, so it stays cheap to draw. */}
            <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(70,100,255,0.4)_0%,rgba(50,70,200,0.13)_35%,transparent_68%)]"
        />
        {/* Soft top edge, so there is no hard line where the hero ends. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-40 bg-gradient-to-b from-ink to-transparent"
        />


        <div className="absolute inset-0" style={{ perspective: PERSPECTIVE }}>
          <div ref={world} className="relative h-full w-full" style={{ transformStyle: "preserve-3d" }}>
            {stops.map((skill, index) => (
              <GalaxyCard
                key={skill.name}
                skill={skill}
                index={index}
                data-galaxy-card
                className="absolute left-1/2 top-1/2 will-change-transform"
                style={cardSize}
              />
            ))}
          </div>
        </div>

        <GalaxyInfo active={active} />
      </div>
    </section>
  );
}

// For people who turned animations off: a plain grid of the same cards.
function GalaxyList() {
  return (
    <section className="px-6 py-24 md:px-10">
      <p className="mb-10 text-xs uppercase tracking-[0.25em] text-cream/60">What I work with</p>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {stops.map((skill, index) => (
          <li key={skill.name}>
            <GalaxyCard skill={skill} index={index} className=" relative aspect-[4/3]" />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Galaxy() {
  const [reduceMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return reduceMotion ? <GalaxyList /> : <GalaxyFlight />;
}