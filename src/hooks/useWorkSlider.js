import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import { projects } from "../data/projects";
import { shuffle } from "../utils/helpers";
import { createTransitionRunner } from "../components/work/transition";

const WHEEL_THRESHOLD = 30; // scroll distance that starts the first step
const WHEEL_STEP = 400; // each extra project needs this much more scrolling in the same burst
const BURST_GAP_MS = 150; // no scrolling for this long ends the burst
const SWIPE_THRESHOLD = 30; // swipe distance in pixels
const SWIPE_STEP = 150; // swipe distance that adds one more project
const MIN_STEPS = 1; // a light scroll skips this many projects
const MAX_STEPS = 4; // most projects one scroll or swipe can skip

const stepsFor = (distance, perStep) =>
  Math.min(MAX_STEPS, Math.max(MIN_STEPS, Math.round(distance / perStep)));

// Which project is shown, and everything that changes it (wheel, keys, swipe, Mix).
export function useWorkSlider() {
  const total = projects.length;
  const [order, setOrder] = useState(() => projects.map((_, i) => i));
  const [pos, setPos] = useState(0);

  const orderRef = useRef(order);
  const posRef = useRef(0);
  const cardRef = useRef(null);
  const runner = useRef(null);

  // the runner plays the card slides one after another; it is stopped when leaving the page
  useEffect(() => {
    runner.current = createTransitionRunner(() => cardRef.current);
    return () => runner.current.kill();
  }, []);

  const go = (dir, steps = 1) => {
    if (document.documentElement.classList.contains("lenis-stopped")) return; // menu is open
    runner.current?.enqueue(
      dir,
      () =>
        flushSync(() => {
          const next = (((posRef.current + dir) % total) + total) % total;
          posRef.current = next;
          setPos(next);
        }),
      steps
    );
  };

  const mix = () => {
    if (!runner.current || runner.current.isBusy()) return;
    let next;
    do {
      next = shuffle(orderRef.current);
    } while (total > 1 && next[0] === orderRef.current[posRef.current]);
    gsap.to(".mix-icon", { rotate: "+=360", duration: 0.8, ease: "power3.inOut" });
    runner.current.enqueue(1, () =>
      flushSync(() => {
        orderRef.current = next;
        posRef.current = 0;
        setOrder(next);
        setPos(0);
      })
    );
  };

  // wheel, keys and swipe
  useEffect(() => {
        let acc = 0; // distance scrolled in this burst, one direction
    let fired = 0; // projects already started for this burst
    let heading = 0; // 1 down, -1 up
    let touchY = null;
    let quietTimer = 0;

    const onWheel = (e) => {
      clearTimeout(quietTimer);
      quietTimer = setTimeout(() => {
        acc = 0;
        fired = 0;
        heading = 0;
      }, BURST_GAP_MS);

      const way = Math.sign(e.deltaY);
      if (!way) return;
      if (way !== heading) {
        heading = way; // turned around: count again
        acc = 0;
        fired = 0;
      }
      acc += Math.abs(e.deltaY);
      if (acc < WHEEL_THRESHOLD) return;

      const wanted = 1 + Math.floor((acc - WHEEL_THRESHOLD) / WHEEL_STEP);
      const room = runner.current ? runner.current.room() : 0;
      const add = Math.min(wanted - fired, room);
      if (add > 0) {
        go(heading, add);
        fired += add;
      }
    };
    const onKey = (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") go(1);
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") go(-1);
    };
    const onTouchStart = (e) => {
      touchY = e.touches[0].clientY;
    };
    const onTouchEnd = (e) => {
      if (touchY == null) return;
      const dy = touchY - e.changedTouches[0].clientY;
      if (Math.abs(dy) > SWIPE_THRESHOLD) go(dy > 0 ? 1 : -1, stepsFor(Math.abs(dy), SWIPE_STEP));
      touchY = null;
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      clearTimeout(quietTimer);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const index = order[pos];
  return { project: projects[index], index, pos, total, order, cardRef, mix };
}