import { projects } from "../../data/projects";
import { palettes } from "./palettes";

// A small tilted stack of three project cards. Shows the project picture when it
// exists, otherwise a gradient with the project name.
export default function CardStack({ indexes = [0, 1, 2], className = "", pile }) {
  return (
    <div
      data-pile={pile}
      className={`pointer-events-none absolute z-0 hidden md:block ${className}`}
      style={{ perspective: 900 }}
    >
      <div className="stack-float">
        <div
          className="relative h-32 w-52 lg:h-36 lg:w-60"
          style={{ transform: "rotateX(58deg) rotateZ(-32deg)", transformStyle: "preserve-3d" }}
        >
          {indexes.map((projectIndex, i) => {
            const p = projects[projectIndex];
            return (
              <div
                key={i}
                className="absolute inset-0 overflow-hidden rounded-md border border-cream/15 shadow-2xl"
                style={{
                  background: palettes[projectIndex % palettes.length],
                  transform: `translateZ(${i * 20}px)`,
                }}
              >
                <img
                  src={p.image}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <span className="absolute left-3 top-2 text-[10px] uppercase tracking-[0.2em] text-white/70">
                  {p.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}