import gsap from "gsap";

const OUT_TIME = 0.3; // old card flies into its pile (a normal, single slide)
const IN_TIME = 0.5; // new card grows out of the other pile
const FAST = 0.4; // speed while many steps are still waiting (share of the normal time, smaller = faster)
const MAX_QUEUE = 6; // most steps that can wait at once
const MEDIA_SHIFT = 6; // % the picture moves against the card (parallax)

// Same tilt as the piles in CardStack.jsx. Change both together.
const PILE_TILT_X = 58;
const PILE_TILT_Z = -32;

const REST = { x: 0, y: 0, scale: 1, rx: 0, rz: 0 };

// How much of the normal time a step takes, depending on how many steps are still waiting after it.
// Many waiting: fast. None waiting: the full, gentle landing.
const speedFor = (after) => {
  if (after <= 0) return 1;
  if (after === 1) return 0.65;
  if (after === 2) return 0.5;
  return FAST;
};

// Runs the card slides one step at a time. Each step looks at how many steps are still waiting,
// so if you keep scrolling, the slowing down is pushed back to the very last step.
// `enqueue(dir, apply, steps)`: dir = 1 flies the old card into the top-left pile and the new one
// comes from the bottom-right pile, dir = -1 is the other way round.
// `apply` swaps to the next project (React state).
export function createTransitionRunner(getCard) {
  const queue = []; // the step that is flying out stays first until it has swapped
  let timeline = null;
  let running = false;
  let phase = ""; // "out" or "in"
  let lastIn = false; // the card that is coming in now is the very last one

  // Moves the card between two states. The transform is written by hand so the order is the
  // same as in the piles (tilt first, then move), which gives the same 3D look.
  const flight = (tl, card, from, to, duration, ease, position) => {
    const state = { ...from };
    const draw = () => {
      card.style.transform = `translate3d(${state.x}px, ${state.y}px, 0) rotateX(${state.rx}deg) rotateZ(${state.rz}deg) scale(${state.scale})`;
    };
    tl.fromTo(
      state,
      { ...from },
      { ...to, duration, ease, immediateRender: false, onStart: draw, onUpdate: draw },
      position
    );
  };

  // Where the card and the two piles are, so the card can fly between them.
  const measure = (card, dir) => {
    const root = card.closest("main") || document;
    const topLeft = root.querySelector('[data-pile="top-left"]');
    const bottomRight = root.querySelector('[data-pile="bottom-right"]');
    const outPile = dir > 0 ? topLeft : bottomRight;
    const inPile = dir > 0 ? bottomRight : topLeft;

    card.style.transform = "";
    const box = card.getBoundingClientRect();
    const cardX = box.left + box.width / 2;
    const cardY = box.top + box.height / 2;

    // A pile that is not on screen (phones): the card just slides up or down and shrinks a little.
    const pileState = (pile, fallbackY) => {
      if (!pile || !pile.offsetParent) return { ...REST, y: fallbackY, scale: 0.85 };
      const pileBox = pile.getBoundingClientRect();
      return {
        x: pileBox.left + pileBox.width / 2 - cardX,
        y: pileBox.top + pileBox.height / 2 - cardY,
        scale: pileBox.width / card.offsetWidth,
        rx: PILE_TILT_X,
        rz: PILE_TILT_Z,
      };
    };
    return {
      outPile,
      outState: pileState(outPile, -window.innerHeight * 0.3 * dir),
      inState: pileState(inPile, window.innerHeight * 0.3 * dir),
    };
  };

  const finish = (card) => {
    gsap.set(card, { clearProps: "transform,opacity" }); // back to its normal CSS position
    running = false;
    phase = "";
    timeline = null;
  };

  const enterStep = (card, dir, geometry, item) => {
    queue.shift();
    item.apply(); // swap the project while the card is hidden inside the pile

    const after = queue.length;
    const speed = speedFor(after);
    const inTime = IN_TIME * speed;
    const isLast = after === 0;
    const media = card.querySelector(".card-media");
    phase = "in";
    lastIn = isLast;

    const tl = gsap.timeline({
      onComplete: () => {
        if (queue.length) startStep();
        else finish(card);
      },
    });
    timeline = tl;

    // new card grows out of the other pile and straightens up
    flight(tl, card, geometry.inState, REST, inTime, isLast ? "power3.out" : "power1.out", 0);
    tl.fromTo(card, { opacity: 0 }, { opacity: 1, duration: inTime * 0.2, ease: "none", immediateRender: false }, 0);
    tl.fromTo(
      media,
      { yPercent: -MEDIA_SHIFT * dir },
      { yPercent: 0, duration: inTime, ease: "power3.out", immediateRender: false },
      0
    );
    tl.fromTo(
      ".swap",
      { yPercent: 60 * dir, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: isLast ? 0.4 : inTime,
        stagger: (isLast ? 0.04 : 0.02) * speed,
        ease: "power3.out",
        immediateRender: false,
      },
      0.05 * speed
    );
  };

  const startStep = () => {
    const card = getCard();
    if (!card || queue.length === 0) {
      running = false;
      return;
    }
    running = true;
    phase = "out";

    const item = queue[0];
    const dir = item.dir;
    const geometry = measure(card, dir);
    const after = queue.length - 1; // steps waiting behind this one
    const speed = speedFor(after);
    const outTime = OUT_TIME * speed;
    const media = card.querySelector(".card-media");

    const tl = gsap.timeline({ onComplete: () => enterStep(card, dir, geometry, item) });
    timeline = tl;

    // old card flies into the pile and fades just before it lands
    flight(tl, card, REST, geometry.outState, outTime, after > 0 ? "power1.in" : "power2.in", 0);
    tl.to(card, { opacity: 0, duration: outTime * 0.3, ease: "none" }, outTime * 0.7);
    if (geometry.outPile) {
      tl.fromTo(
        geometry.outPile,
        { scale: 1 },
        { scale: 1.08, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.out", immediateRender: false },
        outTime * 0.75
      );
    }
    tl.to(media, { yPercent: MEDIA_SHIFT * dir, duration: outTime, ease: "power2.in" }, 0);
    tl.to(".swap", { yPercent: -60 * dir, opacity: 0, duration: outTime, stagger: 0.02 * speed, ease: "power2.in" }, 0);
  };

  return {
    // Add `steps` slides in direction `dir`. They start now, or right after the one that is running.
    enqueue(dir, apply, steps = 1) {
      const flying = running && phase === "out" ? 1 : 0;
      // you turned around: forget the slides that were still waiting
      if (queue.slice(flying).some((item) => item.dir !== dir)) queue.splice(flying);
      for (let i = 0; i < steps && queue.length < MAX_QUEUE; i++) queue.push({ dir, apply });

      if (!running) {
        startStep();
      } else if (phase === "in" && lastIn && timeline) {
        // this card was going to land slowly, but more is coming: finish it quickly
        timeline.timeScale(2.2);
        lastIn = false;
      }
    },
    isBusy: () => running,
        room: () => MAX_QUEUE - queue.length, // how many more steps can be added right now
    kill() {
      if (timeline) timeline.kill();
      queue.length = 0;
      running = false;
      const card = getCard();
      if (card) gsap.set(card, { clearProps: "transform,opacity" });
    },
  };
}