import { useEffect, useRef } from "react";
import { useReveal } from "../hooks/useReveal";
import AboutHero from "../components/about/AboutHero";
import AboutFocus from "../components/about/AboutFocus";
import AboutSkills from "../components/about/AboutSkills";
import AboutCertificates from "../components/about/AboutCertificates";
import AboutCta from "../components/about/AboutCta";
import AboutStory from "../components/about/AboutStory";

const BASE_TITLE = "Abdullah — Front-End Developer";

export default function About() {
  const root = useRef(null);
  useReveal(root);

  useEffect(() => {
    document.title = `About — ${BASE_TITLE}`;
    return () => {
      document.title = BASE_TITLE;
    };
  }, []);

    return (
    <main ref={root}>
      <AboutHero />
      <AboutStory />
      <AboutFocus />
      <AboutSkills />
      <AboutCertificates />
      <AboutCta />
    </main>
  );
}