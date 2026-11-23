import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import SplitTitle from "../ui/SplitTitle";
import { onIntroDone } from "../../hooks/useIntro";
import { useTilt } from "../../hooks/useTilt";
import { intro } from "../../data/about";

const PORTRAIT = "/portrait.png"; // use "/avatar/head.png" for the illustrated head instead
const FADE = "linear-gradient(to bottom, #000 72%, transparent), linear-gradient(to left, transparent, #000 14%)";

// Big "About" title, a short lead and the portrait with a rotating label.
export default function AboutHero() {
  const root = useRef(null);
  const frame = useRef(null);
  useTilt(frame, 8);

  useGSAP(
    () => {
      gsap.set(".title-letter", { yPercent: 110 });
      gsap.set(".ah-fade", { autoAlpha: 0, y: 24 });
      gsap.to(".ah-float", { y: -10, duration: 3.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
      return onIntroDone(() => {
        gsap
          .timeline({ delay: 0.15 })
          .to(".title-letter", { yPercent: 0, duration: 1.1, stagger: 0.05, ease: "power4.out" })
          .to(
            ".ah-fade",
            { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12, ease: "power3.out" },
            "-=0.7"
          );
      });
    },
    { scope: root }
  );

  return (
    <header
      ref={root}
      className="grid items-end gap-12 overflow-x-clip px-6 pb-16 pt-28 md:min-h-svh md:grid-cols-[1.3fr_1fr] md:px-10"
    >
      <div>
        <SplitTitle
          text="About"
          className="font-display text-[length:min(20vw,30vh)] italic leading-[0.9] tracking-tight"
        />
        <p className="ah-fade mt-10 max-w-xl font-display text-2xl italic leading-snug text-cream/90 md:text-3xl">
          {intro[0]}
        </p>
        <div className="ah-fade mt-12 flex items-center gap-4 text-xs uppercase tracking-[0.25em] text-cream/50">
          <span className="block h-px w-12 bg-cream/40" />
          Scroll
        </div>
      </div>

      <div className="ah-fade ah-float relative mx-auto w-full max-w-sm">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 rounded-full blur-3xl"
          style={{ background: "radial-gradient(closest-side, rgba(70,90,190,0.5), transparent)" }}
        />
        <div ref={frame} className="relative">
          <img
            src={PORTRAIT}
            alt="Portrait of Abdullah"
            draggable={false}
            className="w-full object-contain"
            style={{
              maskImage: FADE,
              WebkitMaskImage: FADE,
              maskComposite: "intersect",
              WebkitMaskComposite: "source-in",
            }}
          />

        {/* <AboutAvatar/> */}

          <svg
            viewBox="0 0 200 200"
            aria-hidden="true"
            className="ah-spin absolute right-2 top-2 h-28 w-28 text-cream/70 md:right-4 md:top-4 md:h-36 md:w-36"
          >
            <defs>
              <path id="ah-ring" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
            </defs>
            <text fontSize="12" fill="currentColor" textLength="496" lengthAdjust="spacing" className="uppercase">
              <textPath href="#ah-ring">BSCS Student · Front-End · Bahawalpur · React ·</textPath>
            </text>
          </svg>
        </div>
      </div>
    </header>
  );
}