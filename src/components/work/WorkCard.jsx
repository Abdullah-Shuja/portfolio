import { Link } from "react-router-dom";
import { palettes } from "./palettes";
import { pad } from "../../utils/helpers";

// The big project card in the middle. The picture sits in `.card-media`,
// which moves a little differently from the card (parallax) during the transition.
export default function WorkCard({ project, paletteIndex, number, cardRef }) {
  return (
    <div className="absolute inset-x-0 top-[47%] z-10 flex -translate-y-1/2 justify-center">
      <div className="w-intro" style={{ perspective: 1200 }}>
        <Link
          ref={cardRef}
          to={`/work/${project.slug}`}
          data-cursor
          className="relative block overflow-hidden rounded-lg ring-1 ring-white/10 will-change-transform"
          style={{ height: "var(--card-h)", width: "calc(var(--card-h) * 1.6)" }}
        >
          <div className="card-media absolute inset-0">
            <div
              className="absolute inset-0 scale-[1.16]"
              style={{ background: palettes[paletteIndex % palettes.length] }}
            >
              <img
                key={project.slug}
                src={project.image}
                alt=""
                draggable={false}
                className="absolute inset-0 h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          </div>

          <span className="absolute left-4 top-3 text-xs tracking-[0.25em] text-white/70">
            {pad(number)}
          </span>
          <div className="absolute bottom-3 left-4 flex flex-wrap gap-1.5">
            {project.stack.map((s) => (
              <span
                key={s}
                className="rounded-full border border-white/30 px-2 py-0.5 text-[10px] uppercase tracking-wider text-white/80"
              >
                {s}
              </span>
            ))}
          </div>
        </Link>
      </div>
    </div>
  );
}