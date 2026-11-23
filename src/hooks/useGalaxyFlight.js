import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { cardLook } from "../components/galaxy/flight";
import { LERP, SPACING } from "../components/galaxy/galaxyConfig";

gsap.registerPlugin(ScrollTrigger);

// Flies the camera straight through the cards while you scroll.
// The section is a tall box and the stage inside it is CSS "sticky" (no JS pin).
// `flight.current.current` is the position of the camera in "cards" (0 = first card).
export function useGalaxyFlight({ root, world, count }) {
  const [active, setActive] = useState(0);
  const flight = useRef({ current: 0, target: 0, live: false });

  useGSAP(
    () => {
      const cards = Array.from(world.current.querySelectorAll("[data-galaxy-card]"));

      const place = () => {
        const position = flight.current.current;

        cards.forEach((card, i) => {
          const distance = i - position;
          const { opacity, turn } = cardLook(distance);
          if (opacity < 0.01) {
            card.style.visibility = "hidden";
            return;
          }
          card.style.visibility = "visible";
          card.style.opacity = String(opacity);
          card.style.transform = `translate3d(0, 0, ${-distance * SPACING}px) rotateY(${turn}deg)`;
        });

        const nearest = Math.round(position);
        setActive((previous) => (previous === nearest ? previous : nearest));
      };
      place();

      const tick = () => {
        const state = flight.current;
        if (!state.live || state.current === state.target) return; // nothing to move
        const gap = state.target - state.current;
        state.current = Math.abs(gap) < 0.0005 ? state.target : state.current + gap * LERP;
        place();
      };
      gsap.ticker.add(tick);

      const settle = () => {
        flight.current.current = flight.current.target;
        place();
      };

      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          flight.current.target = self.progress * (count - 1);
        },
        onToggle: (self) => {
          flight.current.live = self.isActive;
        },
        onLeave: settle,
        onLeaveBack: settle,
      });

      return () => gsap.ticker.remove(tick);
    },
    { scope: root }
  );

  return { active, flight };
}