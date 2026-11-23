import { useEffect, useRef } from "react";
import { createPortraitEngine } from "./particles/engine";

// The face made of particles. The work itself lives in ./particles.
// `className` sets the box the portrait lives in (it fills its parent by default).
export default function ParticlePortrait({
  src = "/portrait.png",
  heightRatio = 0.84,
  anchorX = 0.5,
  className = "inset-0",
}) {
  const wrap = useRef(null);
  const canvas = useRef(null);

  useEffect(
    () =>
      createPortraitEngine({
        wrap: wrap.current,
        canvas: canvas.current,
        src,
        heightRatio,
        anchorX,
      }),
    [src, heightRatio, anchorX]
  );

  return (
    <div ref={wrap} className={`absolute z-0 ${className}`}>
      <canvas ref={canvas} className="h-full w-full" />
    </div>
  );
}