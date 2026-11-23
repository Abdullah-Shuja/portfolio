import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import SplitTitle from "../ui/SplitTitle";
import CopyEmail from "./CopyEmail";
import { onIntroDone } from "../../hooks/useIntro";
import { contact } from "../../data/contact";

// Big "Contact" title, a welcome line and the email.
export default function ContactHero() {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.set(".title-letter", { yPercent: 110 });
      gsap.set(".ch-fade", { autoAlpha: 0, y: 24 });
      return onIntroDone(() => {
        gsap
          .timeline({ delay: 0.15 })
          .to(".title-letter", { yPercent: 0, duration: 1.1, stagger: 0.05, ease: "power4.out" })
          .to(
            ".ch-fade",
            { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.15, ease: "power3.out" },
            "-=0.7"
          );
      });
    },
    { scope: root }
  );

  return (
    <header ref={root} className="px-6 pb-12 pt-28 md:px-10">
      <SplitTitle
        text="Contact"
        className="font-display text-[length:min(18vw,28vh)] italic leading-[0.9] tracking-tight"
      />
      <p className="ch-fade mt-8 max-w-xl text-base leading-relaxed text-cream/85 md:text-lg">
        Have a project in mind, a question, or just want to say hello? Send me a message.
      </p>
      <CopyEmail email={contact.email} />
    </header>
  );
}