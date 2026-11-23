import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { onHeroReady } from "../../hooks/useIntro";

const letters = "Abdullah".split("");

export default function HeroName() {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.set(".hero-letter", { yPercent: 115, rotate: 8, transformOrigin: "0% 100%" });
      return onHeroReady(() => {
        gsap.to(".hero-letter", {
          yPercent: 0,
          rotate: 0,
          duration: 1.3,
          stagger: 0.07,
          ease: "power4.out",
        });
      });
    },
    { scope: root }
  );

  return (
    <h1
      ref={root}
      aria-label="Abdullah"
      className="hero-title pointer-events-none absolute bottom-0 left-0 z-10 w-full overflow-hidden px-4 text-center md:px-8"
    >
      <span
        aria-hidden="true"
        className="block whitespace-nowrap font-display text-[length:var(--name)] italic leading-[0.95] tracking-tight"
      >
        {letters.map((l, i) => (
          <span key={i} className="hero-letter inline-block">
            {l}
          </span>
        ))}
      </span>
    </h1>
  );
}