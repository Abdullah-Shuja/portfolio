// The short description on the right.
export default function ProjectSummary({ project }) {
  return (
     <div className="w-intro absolute right-6 top-[calc(min(12vw,20vh)+6.5rem)] z-10 hidden max-w-[320px] text-right text-base leading-relaxed text-cream/90 md:right-10 md:block">
      <div className="overflow-hidden">
        <p className="swap">{project.description}</p>
      </div>
    </div>
  );
}