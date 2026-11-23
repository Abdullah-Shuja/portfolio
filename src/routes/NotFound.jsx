import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { onIntroDone } from "../hooks/useIntro";

export default function NotFound() {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.set(".nf-item", { autoAlpha: 0, y: 30 });
      return onIntroDone(() => {
        gsap.to(".nf-item", {
          autoAlpha: 1,
          y: 0,
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
          delay: 0.2,
        });
      });
    },
    { scope: root }
  );

  return (
    <main
      ref={root}
      className="flex min-h-screen flex-col items-center justify-center px-6 text-center"
    >
      <p className="nf-item font-display text-[length:min(30vw,40vh)] italic leading-none text-cream/90">
        404
      </p>
      <p className="nf-item mt-4 text-cream/70">This page does not exist, or it has moved.</p>
      <Link
        to="/"
        className="nf-item mt-8 rounded-full border border-cream/30 px-6 py-2 text-xs uppercase tracking-widest transition-colors hover:bg-cream hover:text-ink"
      >
        Back to home
      </Link>
    </main>
  );
}