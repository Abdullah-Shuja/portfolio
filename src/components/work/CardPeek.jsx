import { projects } from "../../data/projects";
import { palettes } from "./palettes";
import { pad } from "../../utils/helpers";

// A thin strip of the previous or next project. Only shown on phones.
export default function CardPeek({ projectIndex, number, className = "" }) {
  const project = projects[projectIndex];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 z-0 flex justify-center md:hidden ${className}`}
    >
      <div
        className="relative h-9 overflow-hidden rounded-lg opacity-60 ring-1 ring-white/10"
        style={{
          width: "calc(var(--card-h) * 1.6 * 0.86)",
          background: palettes[projectIndex % palettes.length],
        }}
      >
        <img
          src={project.image}
          alt=""
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <span className="absolute inset-0 flex items-center justify-between px-3 text-[10px] uppercase tracking-[0.2em] text-white/80">
          <span>{pad(number)}</span>
          <span>{project.title}</span>
        </span>
      </div>
    </div>
  );
}