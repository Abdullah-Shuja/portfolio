import { Link } from "react-router-dom";

// Project name and the "View project" link under the card.
export default function ProjectTitle({ project }) {
  return (
    <div className="absolute inset-x-0 top-[calc(47%+var(--card-h)/2+1.1rem)] z-10 flex justify-center">
      <div className="w-intro flex items-baseline gap-8">
        <div className="overflow-hidden">
          <h2 className="swap font-display text-3xl italic md:text-4xl">{project.title}</h2>
        </div>
        <Link
          to={`/work/${project.slug}`}
          className="border-b border-cream/50 pb-0.5 text-sm transition-colors hover:border-gold hover:text-gold"
        >
          View project
        </Link>
      </div>
    </div>
  );
}