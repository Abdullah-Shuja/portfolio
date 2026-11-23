import { useEffect } from "react";
import gsap from "gsap";

// Moves a soft glow slowly towards the mouse, inside `container`.
export function useMouseGlow(container, glow) {
  useEffect(() => {
    const area = container.current;
    const light = glow.current;
    if (!area || !light) return;
    const canHover = window.matchMedia("(hover: hover)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    gsap.set(light, {
      x: area.clientWidth / 2 - light.offsetWidth / 2,
      y: 200,
    });
    if (!canHover || reduceMotion) return;

    const moveX = gsap.quickTo(light, "x", { duration: 1.4, ease: "power3.out" });
    const moveY = gsap.quickTo(light, "y", { duration: 1.4, ease: "power3.out" });

    const onMove = (event) => {
      const box = area.getBoundingClientRect();
      moveX(event.clientX - box.left - light.offsetWidth / 2);
      moveY(event.clientY - box.top - light.offsetHeight / 2);
    };

    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      gsap.killTweensOf(light);
    };
  }, [container, glow]);
}