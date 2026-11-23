import { Link } from "react-router-dom";

// A big link to the next project at the end of the page.
export default function NextProject({ project }) {
  return (
    <section className="border-t border-cream/15 px-6 py-24 md:px-10 md:py-32">
      <p data-reveal className="text-xs uppercase tracking-[0.25em] text-cream/50">
        Next project
      </p>
      <Link
        to={`/work/${project.slug}`}
        data-reveal
        data-cursor
        className="group mt-6 flex items-end justify-between gap-6"
      >
        <span className="font-display text-[length:min(11vw,20vh)] italic leading-[0.95] tracking-tight transition-colors duration-500 group-hover:text-gold">
          {project.title}
        </span>
        <span
          aria-hidden="true"
          className="mb-4 text-4xl transition-transform duration-500 group-hover:translate-x-3 md:text-6xl"
        >
          →
        </span>
      </Link>
    </section>
  );
}