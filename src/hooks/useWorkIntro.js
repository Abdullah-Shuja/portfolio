import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { onIntroDone } from "./useIntro";

// The Work page fades in and the small card stacks float up and down.
export function useWorkIntro(root) {
  useGSAP(
    () => {
      gsap.set(".w-intro", { autoAlpha: 0, y: 40 });
      gsap.to(".stack-float", {
        y: -12,
        duration: 3.2,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
        stagger: 0.6,
      });
      return onIntroDone(() => {
        gsap.to(".w-intro", {
          autoAlpha: 1,
          y: 0,
          duration: 1,
          stagger: 0.1,
          ease: "power3.out",
          delay: 0.9,
        });
      });
    },
    { scope: root }
  );
}