import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { palettes } from "../work/palettes";

gsap.registerPlugin(ScrollTrigger);

// The big picture. It opens up from the edges and the picture inside drifts while you scroll.
export default function ProjectMedia({ project, paletteIndex }) {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.fromTo(
        ".pm-inner",
        { yPercent: -7 },
        {
          yPercent: 7,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
      gsap.from(root.current, {
        clipPath: "inset(14% 10% 14% 10% round 16px)",
        duration: 1.3,
        ease: "power4.out",
        scrollTrigger: { trigger: root.current, start: "top 90%" },
      });
    },
    { scope: root }
  );

  return (
    <div className="px-6 py-12 md:px-10">
      <div
        ref={root}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-lg ring-1 ring-white/10"
      >
        <div className="pm-inner absolute inset-0">
          <div
            className="absolute inset-0 scale-[1.16]"
            style={{ background: palettes[paletteIndex % palettes.length] }}
          >
            <img
              src={project.image}
              alt={`${project.title} preview`}
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}