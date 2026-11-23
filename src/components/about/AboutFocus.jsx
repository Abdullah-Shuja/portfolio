import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { focus } from "../../data/about";
import { skillGroups } from "../../data/skills";
import { pad } from "../../utils/helpers";

gsap.registerPlugin(ScrollTrigger);

// Which skill group and colour belong to each card, in the same order as `focus`.
const CARD_STYLE = [
  { group: "Front-end", tint: "#d9b45c" },
  { group: "Hardware", tint: "#b79cff" },
];

// On big screens the cards slide in sideways while you scroll.
// The section is as tall as the sideways distance, and the stage inside it is CSS "sticky" (no JS pin).
export default function AboutFocus() {
  const root = useRef(null);
  const track = useRef(null);
  const bar = useRef(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(min-width: 768px)", () => {
        const distance = () => Math.max(0, track.current.scrollWidth - window.innerWidth);
        const setHeight = () => {
          root.current.style.height = `${window.innerHeight + distance()}px`;
        };
        setHeight();

        gsap
          .timeline({
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
              invalidateOnRefresh: true,
              onRefreshInit: setHeight,
            },
          })
          .to(track.current, { x: () => -distance(), ease: "none" }, 0)
          .to(bar.current, { scaleX: 1, ease: "none" }, 0);

        return () => {
          root.current.style.height = "";
        };
      });
      return () => media.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} className="relative overflow-x-clip py-16 md:py-0">
      <div className="md:sticky md:top-0 md:h-svh md:overflow-hidden">
        <div
          ref={track}
          className="flex flex-col gap-6 px-6 md:h-full md:w-max md:flex-row md:items-center md:gap-10 md:px-10"
        >
          <div className="shrink-0 md:w-[34vw]">
            <p className="mb-6 text-xs uppercase tracking-[0.25em] text-cream/50">What I do</p>
            <h2 className="font-display text-5xl italic leading-[1] md:text-7xl">
              Two things I
              <br />
              care about.
            </h2>
          </div>

          {focus.map((item, index) => {
            const { group, tint } = CARD_STYLE[index % CARD_STYLE.length];
            const chips = skillGroups.find((g) => g.group === group)?.items ?? [];
            return (
              <article
                key={item.title}
                className="relative flex shrink-0 flex-col justify-between gap-8 overflow-hidden rounded-3xl border border-cream/15 p-8 md:min-h-[min(62vh,520px)] md:w-[min(46vw,640px)] md:p-10"
              >
                <div
                  aria-hidden="true"
                  className="absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-30"
                  style={{ background: `radial-gradient(closest-side, ${tint}, transparent)` }}
                />
                <span
                  className="relative font-display text-7xl italic leading-none text-transparent md:text-8xl"
                  style={{ WebkitTextStroke: `1.5px ${tint}` }}
                >
                  {pad(index + 1)}
                </span>
                <div className="relative">
                  <h3 className="font-display text-3xl italic md:text-4xl">{item.title}</h3>
                  <p className="mt-4 max-w-md leading-relaxed text-cream/75">{item.text}</p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {chips.map(({ name, Icon, tint: iconTint }) => (
                      <li
                        key={name}
                        className="flex items-center gap-2 rounded-full border border-cream/20 px-4 py-1.5 text-xs uppercase tracking-[0.15em] text-cream/80"
                      >
                        <Icon style={{ color: iconTint }} />
                        {name}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}

          <div aria-hidden="true" className="hidden w-[8vw] shrink-0 md:block" />
        </div>

        <div className="absolute inset-x-10 bottom-10 hidden h-px bg-cream/15 md:block">
          <div ref={bar} className="h-full origin-left bg-gold" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>
    </section>
  );
}