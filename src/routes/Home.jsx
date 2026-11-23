import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ParticlePortrait from "../components/home/ParticlePortrait";
import HeroName from "../components/home/HeroName";
import Signature from "../components/home/Signature";
import SplitWords from "../components/ui/SplitWords";
import { onHeroReady } from "../hooks/useIntro";
import { projects } from "../data/projects";
import TechOrbit from "../components/home/TechOrbit";
import Galaxy from "../components/galaxy/Galaxy";
import HomeFloat from "../components/home/HomeFloat";
import SpaceDust from "../components/home/SpaceDust";

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.set(".word", { yPercent: 110 });
      gsap.set(".fade-up", { autoAlpha: 0, y: 18 });

      // text and name drift up and fade as you scroll away
      gsap.to(".hero-scroll, .hero-title", {
        opacity: 0,
        y: -80,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom 35%",
          scrub: true,
        },
      });

      return onHeroReady(() => {
        gsap
          .timeline({ delay: 0.5 })
          .to(".fade-up.info", {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: "power3.out",
          })
          .to(
            ".word",
            { yPercent: 0, duration: 0.9, stagger: 0.035, ease: "power4.out" },
            "-=0.6"
          )
          .to(
            ".fade-up.cta",
            { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out" },
            "-=0.6"
          );
      });
    },
    { scope: root }
  );

  return (
    <main>
      <section
        ref={root}
        className="relative h-svh min-h-[600px] w-full overflow-hidden"
        style={{ "--name": "min(18vw, 26vh)" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(55% 60% at 50% 58%, rgba(70,90,190,0.25), rgba(10,15,31,0) 70%)",
          }}
        />
        <ParticlePortrait anchorX={0.5} heightRatio={0.84} 
         className="inset-x-0 top-[8.5rem] bottom-[calc(var(--name)*1.05+8rem)] md:inset-0"
        />

        <div className="hero-scroll pointer-events-none absolute inset-0 z-10">
          <TechOrbit />
          <Signature className="absolute bottom-[calc(var(--name)*1.05)] right-6 w-[32vw] text-cream/60 md:bottom-auto md:right-[8%] md:top-[44%] md:w-[26vw]" />

          <div className="absolute left-6 top-24 flex flex-wrap gap-x-12 gap-y-4 text-sm md:left-10 md:gap-x-16">
            <div className="fade-up info">
              <p className="text-cream/50">Currently</p>
              <p>BSCS Student</p>
            </div>
            <div className="fade-up info">
              <p className="text-cream/50">Based in</p>
              <p>Bahawalpur, Pakistan</p>
            </div>
          </div>

          <div className="fade-up info pointer-events-auto absolute right-6 top-24 hidden text-right text-sm md:right-10 md:block">
            <p className="text-cream/50">Selected work</p>
            <ul className="mt-1 space-y-0.5">
              {projects.map((p, i) => (
                <li key={p.slug}>
                  <Link
                    to={`/work/${p.slug}`}
                    className="inline-block transition-colors hover:text-gold"
                  >
                    <span className="mr-2 text-cream/40">0{i + 1}</span>
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        <div className="absolute inset-x-6 bottom-[calc(var(--name)*1.05)] flex flex-col items-start gap-4 md:inset-x-10 md:flex-row md:items-end md:justify-between">
  <p className="max-w-[300px] text-sm leading-relaxed text-cream/80 md:max-w-[260px]">
    <SplitWords text="I design and build smooth, animated web interfaces with React. Scroll to explore the work." />
  </p>
  <Link
    to="/work"
    className="fade-up cta pointer-events-auto rounded-full border border-cream/30 px-5 py-2 text-xs uppercase tracking-widest transition-colors hover:bg-cream hover:text-ink"
  >
    Explore the work
  </Link>
</div>
        </div>

        <HeroName />
      </section>
      <SpaceDust/>
      <HomeFloat/>
      <Galaxy/>
    </main>
  );
}