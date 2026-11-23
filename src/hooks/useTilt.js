import { useEffect } from "react";
import gsap from "gsap";

// Tilts an element in 3D towards the mouse while the mouse is over it.
export function useTilt(ref, maxDegrees = 10) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const canHover = window.matchMedia("(hover: hover)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canHover || reduceMotion) return;

    gsap.set(element, { transformPerspective: 900 });
    const rotateX = gsap.quickTo(element, "rotationX", { duration: 0.5, ease: "power3.out" });
    const rotateY = gsap.quickTo(element, "rotationY", { duration: 0.5, ease: "power3.out" });

    const onMove = (event) => {
      const box = element.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width; // 0 to 1 across the element
      const y = (event.clientY - box.top) / box.height;
      rotateY((x - 0.5) * 2 * maxDegrees);
      rotateX(-(y - 0.5) * 2 * maxDegrees);
      element.style.setProperty("--glare-x", `${x * 100}%`);
      element.style.setProperty("--glare-y", `${y * 100}%`);
    };
    const onLeave = () => {
      rotateX(0);
      rotateY(0);
    };

    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerleave", onLeave);
    return () => {
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(element);
    };
  }, [ref, maxDegrees]);
}