import { useEffect, useRef } from "react";
import { useReveal } from "../hooks/useReveal";
import ContactHero from "../components/contact/ContactHero";
import ContactInfo from "../components/contact/ContactInfo";
import ContactForm from "../components/contact/ContactForm";
import ContactGlow from "../components/contact/ContactGlow";

const BASE_TITLE = "Abdullah — Front-End Developer";

export default function Contact() {
  const root = useRef(null);
  const glow = useRef(null);
  useReveal(root);

  useEffect(() => {
    document.title = `Contact — ${BASE_TITLE}`;
    return () => {
      document.title = BASE_TITLE;
    };
  }, []);

  return (
    <main ref={root} className="relative overflow-hidden">
      <ContactGlow container={root} glow={glow} />
      <div className="relative z-10">
        <ContactHero />
        <section className="grid gap-16 border-t border-cream/15 px-6 py-16 md:grid-cols-[1fr_1.3fr] md:px-10 md:py-24">
          <ContactInfo />
          <ContactForm />
        </section>
      </div>
    </main>
  );
}