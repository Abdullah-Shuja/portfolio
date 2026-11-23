import { useRef } from "react";
import { useTilt } from "../../hooks/useTilt";

// A card that tilts towards the mouse, with a soft glare that follows it.
export default function TiltCard({ children, className = "", maxDegrees = 8 }) {
  const card = useRef(null);
  useTilt(card, maxDegrees);

  return (
    <div ref={card} className={`tilt-card relative ${className}`}>
      {children}
      <span
        aria-hidden="true"
        className="tilt-glare pointer-events-none absolute inset-0 rounded-[inherit]"
      />
    </div>
  );
}