import { useRef } from "react";
import { Link } from "react-router-dom";
import { useMagnetic } from "../../hooks/useMagnetic";
import AboutWave from "./AboutWave";

// The closing section with a button that leans towards the mouse.
export default function AboutCta() {
  const button = useRef(null);
  useMagnetic(button, 0.35);

  return (
    <section className="relative overflow-hidden border-t border-cream/15 px-6 py-24 text-center md:py-40">
      <div className="pointer-events-none absolute bottom-0 right-[1%] hidden xl:block">
      <AboutWave />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[50vmax] w-[50vmax] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-[120px]"
        style={{ background: "#6a7fe0" }}
      />
      <p data-reveal className="relative mb-8 text-xs uppercase tracking-[0.25em] text-cream/50">
        Next
      </p>
      <h2
        data-reveal
        className="relative font-display text-[length:min(13vw,18vh)] italic leading-[0.95]"
      >
        Let&apos;s build
        <br />
        something together
      </h2>
      <div data-reveal className="relative mt-14">
        <Link
          ref={button}
          to="/contact"
          className="inline-block rounded-full border border-gold px-10 py-5 text-sm uppercase tracking-[0.25em] text-gold transition-colors hover:bg-gold hover:text-ink"
        >
          Say hello →
        </Link>
      </div>
    </section>
  );
}