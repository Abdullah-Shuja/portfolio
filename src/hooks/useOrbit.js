import { useEffect } from "react";
import gsap from "gsap";
import { onHeroReady } from "./useIntro";

const SPEED = 0.35; // how fast they circle (radians per second)
const MOUSE_BOOST = 0.9; // how much the mouse position changes the speed
const TILT = -0.2; // tilt of the whole orbit (radians)
const RATIO = 0.62; // height of the orbit compared to its width
const WIDTH_SHARE = 0.25; // orbit radius as a share of the page width

// Moves the items inside `root` around an ellipse. Items at the back are small and dark,
// items at the front are big and bright.
export function useOrbit(root) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll("[data-orbit-item]"));
    const ring = el.querySelector("[data-orbit-ring]");
    const parent = el.parentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const state = { angle: 0, spread: reduceMotion ? 1 : 0 }; // spread: 0 = centre, 1 = full size
    const pointer = { x: 0 }; // -1 (left of the page) to 1 (right)
    let speed = SPEED;
    let rx = 0;
    let ry = 0;

    const measure = () => {
      rx = Math.min(parent.clientWidth * WIDTH_SHARE, parent.clientHeight * 0.55);
      ry = rx * RATIO;
      if (ring) {
        ring.style.width = `${rx * 2}px`;
        ring.style.height = `${ry * 2}px`;
        ring.style.marginLeft = `${-rx}px`;
        ring.style.marginTop = `${-ry}px`;
        ring.style.transform = `rotate(${TILT}rad)`;
      }
    };
    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(parent);

    const onMove = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);

    const cosTilt = Math.cos(TILT);
    const sinTilt = Math.sin(TILT);

    const place = () => {
      if (window.scrollY > window.innerHeight) return; // nobody can see it
      if (ring) ring.style.opacity = String(state.spread * 0.9);
      items.forEach((item, i) => {
        const a = state.angle + (i / items.length) * Math.PI * 2;
        const ex = Math.cos(a) * rx * state.spread;
        const ey = Math.sin(a) * ry * state.spread;
        const x = ex * cosTilt - ey * sinTilt;
        const y = ex * sinTilt + ey * cosTilt;
        const depth = (Math.sin(a) + 1) / 2; // 0 at the back, 1 at the front
        item.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${0.7 + 0.5 * depth})`;
        item.style.opacity = String(state.spread * (0.5 + 0.5 * depth));
        item.style.filter = `brightness(${0.45 + 0.65 * depth})`;
        item.style.zIndex = String(Math.round(depth * 10));
      });
    };

    const tick = (time, deltaTime) => {
      const dt = deltaTime / 1000;
      if (!reduceMotion) {
        const target = SPEED * (1 + pointer.x * MOUSE_BOOST);
        speed += (target - speed) * Math.min(1, dt * 3);
        state.angle += speed * dt;
      }
      place();
    };
    gsap.ticker.add(tick);

    // after the portrait is ready, the blocks spread out from the centre
    const stopIntro = reduceMotion
      ? () => {}
      : onHeroReady(() => {
          gsap.to(state, { spread: 1, duration: 2.2, ease: "power3.out", delay: 0.6 });
        });

    return () => {
      gsap.ticker.remove(tick);
      gsap.killTweensOf(state);
      window.removeEventListener("pointermove", onMove);
      resizeObserver.disconnect();
      stopIntro();
    };
  }, [root]);
}