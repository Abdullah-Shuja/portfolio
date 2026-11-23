import { journey } from "../../data/journey";

// A vertical timeline with a dot for every milestone.
export default function AboutJourney() {
  return (
    <section className="border-t border-cream/15 px-6 py-16 md:px-10 md:py-24">
      <p data-reveal className="mb-10 text-xs uppercase tracking-[0.25em] text-cream/50">
        Journey
      </p>
      <ol className="relative ml-2 border-l border-cream/20 pl-8 md:ml-4 md:pl-12">
        {journey.map(({ when, title, text }) => (
          <li key={title} data-reveal className="relative pb-12 last:pb-0">
            <span className="absolute -left-[2.4rem] top-1.5 h-3 w-3 rounded-full bg-gold ring-4 ring-ink md:-left-[3.4rem]" />
            <p className="text-xs uppercase tracking-[0.25em] text-gold">{when}</p>
            <h3 className="mt-2 font-display text-2xl italic md:text-3xl">{title}</h3>
            <p className="mt-2 max-w-xl leading-relaxed text-cream/70">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}