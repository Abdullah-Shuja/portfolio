import ScrollText from "../ui/ScrollText";
import { intro } from "../../data/about";

// The second part of the introduction. Its words light up as you scroll.
export default function AboutStory() {
  return (
    <section className="px-6 py-24 md:px-10 md:py-40">
      <ScrollText
        text={intro[1]}
        className="max-w-5xl font-display text-3xl italic leading-[1.25] md:text-5xl md:leading-[1.2]"
      />
      <p data-reveal className="mt-12 max-w-xl leading-relaxed text-cream/70 md:ml-auto">
        {intro[2]}
      </p>
    </section>
  );
}