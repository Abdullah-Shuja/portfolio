import { useRef } from "react";
import { techOrbit } from "../../data/techOrbit";
import { useOrbit } from "../../hooks/useOrbit";

// Small glass boxes with technology icons circling the portrait.
export default function TechOrbit() {
  const root = useRef(null);
  useOrbit(root);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-[51%] hidden h-0 w-0 md:block"
    >
      <div
        data-orbit-ring
        className="absolute left-0 top-0 rounded-full border border-cream/10 opacity-0"
      />
      {techOrbit.map(({ name, Icon, tint }, i) => (
        <div
          key={name}
          data-orbit-item
          className="absolute left-0 top-0 opacity-0 will-change-transform"
          style={{ perspective: 400 }}
        >
          <div
            className="orbit-box orbit-wobble relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl"
            style={{ "--tint": tint, color: tint, animationDelay: `${-i * 1.3}s` }}
          >
            <Icon
              className="relative z-10 text-2xl"
              style={{ filter: "drop-shadow(0 0 6px var(--tint))" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}