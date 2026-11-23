import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

const OPEN_SPEED = 1;
const CLOSE_SPEED = 1.4; // closing is a little faster than opening

// Builds the open/close timeline of the menu and plays it when `open` changes.
export function useMenuAnimation(root, open, onClose) {
  const timeline = useRef(null);

  useGSAP(
    () => {
      gsap.set(root.current, { visibility: "hidden" });
      timeline.current = gsap
        .timeline({ paused: true })
        .set(root.current, { visibility: "visible" })
        .fromTo(
          root.current,
          { clipPath: "inset(0 0 100% 0)" },
          { clipPath: "inset(0 0 0% 0)", duration: 0.85, ease: "power4.inOut" }
        )
        .from(
          ".menu-link",
          { yPercent: 110, stagger: 0.08, duration: 0.8, ease: "power4.out" },
          "-=0.35"
        )
        .from(
          ".menu-line",
          { scaleX: 0, transformOrigin: "left", stagger: 0.08, duration: 0.9, ease: "power3.out" },
          "<"
        )
        .from(
          ".menu-fade",
          { opacity: 0, y: 20, stagger: 0.1, duration: 0.7, ease: "power2.out" },
          "-=0.6"
        );
    },
    { scope: root }
  );

  useEffect(() => {
    const menuTimeline = timeline.current;
    if (!menuTimeline) return;
    if (open) menuTimeline.timeScale(OPEN_SPEED).play();
    else menuTimeline.timeScale(CLOSE_SPEED).reverse();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open, onClose]);
}