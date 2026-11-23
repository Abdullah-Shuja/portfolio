import { useMouseGlow } from "../../hooks/useMouseGlow";

// Soft blue glow behind the page that drifts towards the mouse.
export default function ContactGlow({ container, glow }) {
  useMouseGlow(container, glow);

  return (
    <div
      ref={glow}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-0 h-[45vmax] w-[45vmax] rounded-full opacity-[0.16] blur-[110px]"
      style={{ background: "#6a7fe0" }}
    />
  );
}