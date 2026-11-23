import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { onIntroDone } from "../../hooks/useIntro";

const SAMPLES = 220;

export default function Signature({ className = "" }) {
  const svg = useRef(null);
  const path = useRef(null);

  useGSAP(() => {
    const el = svg.current;
    const p = path.current;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      gsap.set(el, { opacity: 1 });
      gsap.set(p, { strokeDashoffset: 0 });
      return;
    }

    // hand the signature over to the canvas, where it wanders behind the portrait
    const release = () => {
      if (!window.matchMedia("(min-width: 768px)").matches) return;
      const m = p.getScreenCTM();
      if (!m || !el.getBoundingClientRect().width) return;
      const len = p.getTotalLength();
      const points = Array.from({ length: SAMPLES }, (_, i) => {
        const q = p.getPointAtLength((len * i) / (SAMPLES - 1));
        const s = new DOMPoint(q.x, q.y).matrixTransform(m);
        return { x: s.x, y: s.y };
      });
      gsap.set(el, { opacity: 0 });
      window.dispatchEvent(
        new CustomEvent("signature-release", {
          detail: { points, lineWidth: 2 * Math.hypot(m.a, m.b) },
        })
      );
    };


    const stopIntro = onIntroDone(() => {
      gsap
        .timeline({ delay: 1.4 })
        // the whole signature glides in while it is being written
        .fromTo(
          el,
          { x: 140, y: 60, rotate: -6, scale: 0.9, opacity: 0 },
          { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, duration: 4.6, ease: "power3.out" },
          0
        )
        .fromTo(
          p,
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 4.6, ease: "power1.inOut" },
          0
        )
        .add(release, "+=1.8");
    });

    return () => {
      stopIntro();
    };
  });

  return (
    <svg
      ref={svg}
      viewBox="0 0 600 220"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ opacity: 0 }}
    >
      <path
        ref={path}
        d="M12 168 C 50 150, 92 40, 118 38 C 146 36, 140 150, 128 170 C 120 184, 104 176, 118 150 C 140 108, 190 118, 214 126 C 246 137, 258 84, 238 70 C 222 60, 212 90, 236 116 C 268 152, 316 150, 352 110 C 372 88, 384 120, 410 124 C 440 128, 452 70, 484 66 C 512 62, 520 108, 548 100 L 588 34"
        pathLength="1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
      />
    </svg>
  );
}    