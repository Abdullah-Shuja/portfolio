import { useRef } from "react";
import CardStack from "../components/work/CardStack";
import WorkCard from "../components/work/WorkCard";
import ProjectDetails from "../components/work/ProjectDetails";
import ProjectSummary from "../components/work/ProjectSummary";
import ProjectTitle from "../components/work/ProjectTitle";
import MixButton from "../components/work/MixButton";
import CardPeek from "../components/work/CardPeek";
import { useWorkIntro } from "../hooks/useWorkIntro";
import { useWorkSlider } from "../hooks/useWorkSlider";
import { pad } from "../utils/helpers";
import WorkWord from "../components/work/WorkWord";

export default function Work() {
  const root = useRef(null);
  useWorkIntro(root);
    const { project, index, pos, total, order, cardRef, mix } = useWorkSlider(root);
  // the three projects coming up after the current one, starting `from` steps ahead
  const upcoming = (from) => [0, 1, 2].map((i) => order[(pos + from + i) % total]);

  return (
    <main
      ref={root}
      className="relative h-svh min-h-[560px] overflow-hidden [--card-h:min(52vw,38svh)] md:[--card-h:min(31vw,50vh)]" >
      <CardStack  pile="top-left" indexes={upcoming(1)} className="left-[20%] top-[9%]" />
      <CardStack  pile="bottom-right" indexes={upcoming(3)} className="bottom-[15%] right-[9%]" />
            <CardPeek
        projectIndex={order[(pos - 1 + total) % total]}
        number={((pos - 1 + total) % total) + 1}
        className="top-[calc(47%-var(--card-h)/2-3rem)]"
      />
      <CardPeek
        projectIndex={order[(pos + 1) % total]}
        number={((pos + 1) % total) + 1}
        className="top-[calc(47%+var(--card-h)/2+5rem)]"
      />

      

      <ProjectSummary project={project} />
      <ProjectDetails project={project} />
      <WorkCard project={project} paletteIndex={index} number={pos + 1} cardRef={cardRef} />
      <ProjectTitle project={project} />
      <MixButton onClick={mix} />

      <p className="w-intro absolute bottom-6 right-6 z-10 text-xs tracking-[0.25em] text-cream/60 md:right-10">
        {pad(pos + 1)} / {pad(total)}
      </p>
              <WorkWord size={200} className="w-intro absolute right-[8%] top-[3%] z-0 hidden md:flex" />
            <p
        aria-hidden="true"
        className="w-intro pointer-events-none absolute bottom-0 left-4 z-0 hidden font-display text-[length:min(11vw,19vh)] italic leading-[0.8] md:left-8 md:block"
        style={{ color: "transparent", WebkitTextStroke: "1px rgba(243,239,230,0.3)" }}
      >
        Selected
      </p>
    </main>
  );
}