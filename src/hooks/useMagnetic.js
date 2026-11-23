import { useEffect } from "react";
import gsap from "gsap";

const REACH = 140; // how close (in pixels) the mouse must be before the element follows it

// Pulls an element a little towards the mouse when the mouse is near it.
export function useMagnetic(ref, strength = 0.35) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const canHover = window.matchMedia("(hover: hover)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canHover || reduceMotion) return;

    const moveX = gsap.quickTo(element, "x", { duration: 0.6, ease: "power3.out" });
    const moveY = gsap.quickTo(element, "y", { duration: 0.6, ease: "power3.out" });

    const onMove = (event) => {
      const box = element.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      const near = Math.hypot(dx, dy) < REACH + box.width / 2;
      moveX(near ? dx * strength : 0);
      moveY(near ? dy * strength : 0);
    };

    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      gsap.killTweensOf(element);
    };
  }, [ref, strength]);
}