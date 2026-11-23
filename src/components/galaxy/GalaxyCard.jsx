import { pad } from "../../utils/helpers";

// One skill card. Its position comes from outside (`className` and `style`).
export default function GalaxyCard({ skill, index, className = "", style, ...rest }) {
  const { Icon, name, tint, group } = skill;

  return (
    <div
      className={` flex flex-col items-center justify-center gap-5 overflow-hidden rounded-2xl bg-ink-2 shadow-2xl ring-1 ring-white/15 ${className}`}
      style={style}
      {...rest}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0"
       style={{ background: "radial-gradient(circle at 50% 38%, rgba(70, 90, 190, 0.35), transparent 65%)" }}
      />
      <Icon className="relative text-6xl md:text-8xl" style={{ color: tint }} />
      <h3 className="relative px-4 text-center font-display text-2xl italic text-cream md:text-4xl">{name}</h3>
      <span className="absolute left-4 top-3 text-xs tracking-[0.25em] text-cream/50">{pad(index + 1)}</span>
      <span className="absolute bottom-4 text-[10px] uppercase tracking-[0.25em] text-cream/50">{group}</span>
    </div>
  );
}