import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import SplitTitle from "../ui/SplitTitle";
import { onIntroDone } from "../../hooks/useIntro";
import { pad } from "../../utils/helpers";

// Back link, counter and the big project name that rises letter by letter.
export default function ProjectHero({ project, number, total }) {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.set(".title-letter", { yPercent: 110 });
      gsap.set(".ph-fade", { autoAlpha: 0, y: 16 });
      return onIntroDone(() => {
        gsap
          .timeline({ delay: 0.15 })
          .to(".title-letter", { yPercent: 0, duration: 1.1, stagger: 0.025, ease: "power4.out" })
          .to(
            ".ph-fade",
            { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" },
            "-=0.6"
          );
      });
    },
    { scope: root }
  );

  return (
    <header ref={root} className="px-6 pb-12 pt-28 md:px-10">
      <div className="ph-fade mb-10 flex items-center justify-between text-sm">
        <Link
          to="/work"
          className="inline-flex items-center gap-2 text-cream/70 transition-colors hover:text-gold"
        >
          <span aria-hidden="true">←</span> All work
        </Link>
        <p className="tracking-[0.25em] text-cream/60">
          {pad(number)} / {pad(total)}
        </p>
      </div>

      <SplitTitle
        text={project.title}
        className="font-display text-[length:min(11vw,20vh)] italic leading-[0.95] tracking-tight"
      />
    </header>
  );
}