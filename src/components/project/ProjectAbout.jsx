const hasLink = (url) => Boolean(url) && url !== "#";

const linkClass =
  "inline-flex items-center gap-2 rounded-full border border-cream/30 px-5 py-2 text-xs uppercase tracking-widest transition-colors hover:bg-cream hover:text-ink";

// What the project is, what it was built with, and where to see it.
export default function ProjectAbout({ project }) {
  return (
    <section className="grid gap-10 px-6 py-16 md:grid-cols-[1fr_2fr] md:px-10 md:py-24">
      <p data-reveal className="text-xs uppercase tracking-[0.25em] text-cream/50">
        About the project
      </p>

      <div>
        <p
          data-reveal
          className="font-display text-2xl leading-snug md:text-4xl"
        >
          {project.description}
        </p>

        <div data-reveal className="mt-10 flex flex-wrap gap-2">
          {project.stack.map((s) => (
            <span
              key={s}
              className="rounded-full border border-cream/25 px-3 py-1 text-xs uppercase tracking-wider text-cream/80"
            >
              {s}
            </span>
          ))}
        </div>

        {(hasLink(project.live) || hasLink(project.github)) && (
          <div data-reveal className="mt-10 flex flex-wrap gap-4">
            {hasLink(project.live) && (
              <a href={project.live} target="_blank" rel="noreferrer" className={linkClass}>
                Live site <span aria-hidden="true">↗</span>
              </a>
            )}
            {hasLink(project.github) && (
              <a href={project.github} target="_blank" rel="noreferrer" className={linkClass}>
                Source code <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
}