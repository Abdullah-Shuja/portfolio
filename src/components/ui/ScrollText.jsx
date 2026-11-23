import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

// A paragraph whose words light up one by one as you scroll past it.
export default function ScrollText({ text, className = "" }) {
  const root = useRef(null);

  useGSAP(
    () => {
      const words = root.current.querySelectorAll(".scroll-word");
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduceMotion) {
        gsap.set(words, { opacity: 1 });
        return;
      }
      gsap.fromTo(
        words,
        { opacity: 0.15 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: {
            trigger: root.current,
            start: "top 85%",
            end: "bottom 45%",
            scrub: true,
          },
        }
      );
    },
    { scope: root }
  );

  return (
    <p ref={root} aria-label={text} className={className}>
      {text.split(" ").map((word, index) => (
        <span key={index}>
          <span aria-hidden="true" className="scroll-word inline-block" style={{ opacity: 0.15 }}>
            {word}
          </span>{" "}
        </span>
      ))}
    </p>
  );
}