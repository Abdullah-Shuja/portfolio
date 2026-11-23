import { useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { projects } from "../data/projects";
import { useReveal } from "../hooks/useReveal";
import ProjectHero from "../components/project/ProjectHero";
import ProjectMeta from "../components/project/ProjectMeta";
import ProjectMedia from "../components/project/ProjectMedia";
import ProjectAbout from "../components/project/ProjectAbout";
import NextProject from "../components/project/NextProject";
import NotFound from "./NotFound";

const BASE_TITLE = "Abdullah — Front-End Developer";

export default function ProjectDetail() {
  const { slug } = useParams();
  const root = useRef(null);
  const index = projects.findIndex((p) => p.slug === slug);

  useReveal(root);

  useEffect(() => {
    document.title = index === -1 ? `Not found — ${BASE_TITLE}` : `${projects[index].title} — Abdullah`;
    return () => {
      document.title = BASE_TITLE;
    };
  }, [index]);

  if (index === -1) return <NotFound />;

  const project = projects[index];
  const next = projects[(index + 1) % projects.length];

  // `key` restarts every animation when you jump from one project to the next
  return (
    <main ref={root} key={slug}>
      <ProjectHero project={project} number={index + 1} total={projects.length} />
      <ProjectMeta project={project} />
      <ProjectMedia project={project} paletteIndex={index} />
      <ProjectAbout project={project} />
      <NextProject project={next} />
    </main>
  );
}