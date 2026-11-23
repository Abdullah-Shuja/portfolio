import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import PaperPlane from "./PaperPlane";
import { contact } from "../../data/contact";

// Shown after sending: a plane flies away, a tick draws itself, then the thank-you text appears.
export default function SentMessage({ mode, onReset }) {
  const root = useRef(null);

  useGSAP(
    () => {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduceMotion) {
        gsap.set(".cf-plane", { autoAlpha: 0 });
        gsap.set(".cf-draw", { strokeDashoffset: 0 });
        return;
      }

      gsap.set(".cf-draw", { strokeDashoffset: 1 });
      gsap.set(".cf-text > *", { autoAlpha: 0, y: 24 });
      gsap
        .timeline()
        .fromTo(
          ".cf-plane",
          { x: -30, y: 70, rotate: -25, autoAlpha: 0 },
          { x: 0, y: 0, autoAlpha: 1, duration: 0.3 }
        )
        .to(".cf-plane", { x: 420, y: -130, rotate: -12, duration: 1.3, ease: "power2.in" })
        .to(".cf-plane", { autoAlpha: 0, duration: 0.2 }, "-=0.2")
        .to(".cf-draw", { strokeDashoffset: 0, duration: 0.8, stagger: 0.3, ease: "power2.out" }, "-=0.6")
        .to(".cf-text > *", { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" }, "-=0.4");
    },
    { scope: root }
  );

  return (
    <div ref={root} role="status" className="relative">
      <PaperPlane className="cf-plane pointer-events-none absolute left-0 top-4 h-12 w-12 text-gold" />

      <svg viewBox="0 0 72 72" fill="none" aria-hidden="true" className="h-16 w-16 text-gold">
        <circle
          className="cf-draw"
          cx="36"
          cy="36"
          r="30"
          pathLength="1"
          stroke="currentColor"
          strokeWidth="2"
          style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
        />
        <path
          className="cf-draw"
          d="M23 37 L32 46 L50 26"
          pathLength="1"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
        />
      </svg>

      <div className="cf-text mt-8">
        <h2 className="font-display text-4xl italic md:text-5xl">Thank you.</h2>
        <p className="mt-4 max-w-md text-cream/80">
          {mode === "endpoint"
            ? "Your message has been sent. I will get back to you soon."
            : `Your email app should now open with the message ready to send. If nothing opens, write to me directly at ${contact.email}.`}
        </p>
        <button
          type="button"
          onClick={onReset}
          className="mt-8 rounded-full border border-cream/30 px-8 py-3 text-xs uppercase tracking-widest transition-colors hover:bg-cream hover:text-ink"
        >
          Send another message
        </button>
      </div>
    </div>
  );
}