import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = resolve;
    img.src = src;
  });

export default function Loader({ onDone }) {
  const root = useRef(null);
  const count = useRef(null);
  const bar = useRef(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        onDone();
        return;
      }

      let dead = false;
      const state = { v: 0 };
      const render = () => {
        count.current.textContent = String(Math.round(state.v)).padStart(3, "0");
        bar.current.style.transform = `scaleX(${state.v / 100})`;
      };

      // Real loading: fonts + portrait image (max wait 4s)
      const ready = Promise.race([
        Promise.all([document.fonts.ready, loadImage("/portrait.png")]),
        new Promise((r) => setTimeout(r, 4000)),
      ]);

      const finish = () => {
        if (dead) return;
        gsap
          .timeline({ onComplete: onDone })
          .to(state, { v: 100, duration: 0.5, ease: "power1.out", onUpdate: render })
          .to(
            ".loader-in",
            { yPercent: -110, stagger: 0.05, duration: 0.6, ease: "power3.in" },
            "+=0.15"
          )
          .to(root.current, { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, "-=0.2");
      };

      gsap.from(".loader-in", {
        yPercent: 110,
        stagger: 0.1,
        duration: 0.9,
        ease: "power4.out",
      });

      gsap.to(state, {
        v: 90,
        duration: 1.6,
        ease: "power2.out",
        onUpdate: render,
        onComplete: () => ready.then(finish),
      });

      return () => {
        dead = true;
      };
    },
    { scope: root }
  );

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-ink text-cream"
    >
      <div className="overflow-hidden">
        <div className="loader-in font-display text-[length:min(28vw,34vh)] italic leading-none text-gold">
          <span ref={count}>000</span>
        </div>
      </div>
            <div className="mt-6 max-w-full overflow-hidden px-6">
        <p className="loader-in text-center text-[10px] uppercase tracking-[0.2em] text-cream/70 sm:text-xs sm:tracking-[0.3em]">
          Abdullah — Front-End Developer
        </p>
      </div>
      <div className="absolute inset-x-6 bottom-10 h-px bg-cream/15 md:inset-x-10">
        <div
          ref={bar}
          className="h-full origin-left bg-gold"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </div>
  );
}