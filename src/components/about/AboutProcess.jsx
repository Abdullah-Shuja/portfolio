import { principles } from "../../data/principles";

// Four short cards about how I work.
export default function AboutProcess() {
  return (
    <section className="border-t border-cream/15 px-6 py-16 md:px-10 md:py-24">
      <p data-reveal className="mb-10 text-xs uppercase tracking-[0.25em] text-cream/50">
        How I build
      </p>
      <div className="grid gap-px overflow-hidden rounded-2xl border border-cream/15 bg-cream/15 md:grid-cols-2">
        {principles.map(({ title, text }, index) => (
          <article
            key={title}
            data-reveal
            className="group bg-ink p-8 transition-colors duration-500 hover:bg-ink-2 md:p-10"
          >
            <span
              className="font-display text-5xl italic text-transparent transition-colors duration-500 group-hover:text-gold"
              style={{ WebkitTextStroke: "1px #d9b45c" }}
            >
              0{index + 1}
            </span>
            <h3 className="mt-6 font-display text-2xl italic md:text-3xl">{title}</h3>
            <p className="mt-3 max-w-md leading-relaxed text-cream/70">{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}