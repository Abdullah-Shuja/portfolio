import { onIntroDone } from "../../../hooks/useIntro";
import { MOBILE_PARTICLES, SNAKE_RADIUS } from "./constants";
import { makeDust, drawDust } from "./dust";
import { findBounds, sampleParticles } from "./portrait";
import { createSignature } from "./signature";
import { launch, updateParticle } from "./motion";
import { pickParticleCount } from "./speed";

const MAX_DPR = 1.5; // sharper than this costs speed for no visible gain
const REVEAL_FALLBACK_MS = 5000; // the canvas always shows up after this
const RESIZE_DEBOUNCE_MS = 200;
const RESIZE_MIN_CHANGE = 60; // smaller size changes (like a scrollbar) do not rebuild

// The twinkle of the particles: 8 groups, each with its own speed and phase.
const SHIMMER_SPEEDS = [2.1, 2.7, 3.3, 1.7, 2.9, 3.7, 1.9, 3.1];
const SHIMMER_PHASES = [0, 0.8, 1.6, 2.4, 3.2, 4.0, 4.8, 5.6];

// Works out numbers the motion code reuses every frame, and orders the particles by colour
// so the canvas colour only changes about 24 times per frame instead of thousands of times.
function prepare(list) {
  list.sort((a, b) => (a.c < b.c ? -1 : a.c > b.c ? 1 : 0));
  for (const p of list) {
    p.sph = Math.sin(p.ph);
    p.cph = Math.cos(p.ph);
    const drift = p.hy * 0.012;
    p.sq = Math.sin(drift);
    p.cq = Math.cos(drift);
    const lift = p.ph * 1.3;
    p.s13 = Math.sin(lift);
    p.c13 = Math.cos(lift);
  }
  return list;
}

// Runs the particle portrait on a canvas. Returns a function that stops it.
export function createPortraitEngine({ wrap, canvas, src, heightRatio, anchorX }) {
  const cv = canvas;
  const ctx = cv.getContext("2d");

  let w = 0;
  let h = 0;
  let raf = 0;
  let particles = [];
  let dust = [];
  let face = null; // ellipse the signature bounces off
  let bbox = null; // the visible area of the portrait image
  let visible = true;
  let menuOpen = false; // the menu covers the page, so the portrait rests
  let released = false; // the intro is over
  let imgReady = false;
  let needInit = false; // particles are built but have not started flying in yet
  let launched = false;
  let dead = false;
  let lastNow = 0;
  let resizeTimer = 0;
  let revealTimer = 0;
  const maxParticles = Math.min(
    pickParticleCount(),
    window.matchMedia("(pointer: coarse)").matches ? MOBILE_PARTICLES : Infinity
  );
  const mouse = { x: -9999, y: -9999 };
  const signature = createSignature(() => ({ w, h, face }));
  const shimmer = new Float32Array(SHIMMER_SPEEDS.length);
  const frame = {
    t: 0,
    dt: 0,
    f: 0,
    damp: 0,
    scat: 0,
    w: 0,
    h: 0,
    mouse,
    reps: signature.reps,
    sin08: 0,
    cos08: 1,
    sin05: 0,
    cos05: 1,
    sin07: 0,
    cos07: 1,
    repsOn: false,
    rx0: 0,
    rx1: 0,
    ry0: 0,
    ry1: 0,
  };

  window.__portraitReady = false;

  // ---------- fade in ----------
  cv.style.opacity = "0";
  const reveal = () => {
    clearTimeout(revealTimer);
    cv.style.transition = "opacity 1.4s ease";
    cv.style.opacity = "1";
  };
  revealTimer = setTimeout(reveal, REVEAL_FALLBACK_MS);

  // ---------- size and build ----------
  const fitCanvas = (width, height) => {
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    w = width;
    h = height;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const build = () => {
    const rect = wrap.getBoundingClientRect();
    const oldW = w;
    const oldH = h;
    fitCanvas(rect.width, rect.height);
    if (oldW && oldH) signature.scaleFinished(w / oldW, h / oldH);
    dust = makeDust(w, h);
    if (!imgReady) return;

    const result = sampleParticles({ img, bbox, w, h, heightRatio, anchorX, maxParticles });
    face = result.face;
    particles = prepare(result.particles);

    if (launched) {
      // rebuilt after the intro: keep everything in place instead of restarting
      const now = performance.now() / 1000;
      for (const p of particles) {
        p.x = p.hx;
        p.y = p.hy;
        p.vx = 0;
        p.vy = 0;
        p.state = 0;
        p.until = p.trav ? now + 3 + Math.random() * 9 : Infinity;
      }
      needInit = false;
    } else {
      needInit = true;
    }
  };

  // The box around the signature. Particles outside it are never checked against it.
  const boxAroundSignature = () => {
    const reps = signature.reps;
    if (reps.length === 0) {
      frame.repsOn = false;
      return;
    }
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (let j = 0; j < reps.length; j++) {
      const rp = reps[j];
      if (rp.x < x0) x0 = rp.x;
      if (rp.x > x1) x1 = rp.x;
      if (rp.y < y0) y0 = rp.y;
      if (rp.y > y1) y1 = rp.y;
    }
    frame.repsOn = true;
    frame.rx0 = x0 - SNAKE_RADIUS;
    frame.rx1 = x1 + SNAKE_RADIUS;
    frame.ry0 = y0 - SNAKE_RADIUS;
    frame.ry1 = y1 + SNAKE_RADIUS;
  };

  // ---------- main loop ----------
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    if (!visible || menuOpen) return;

    const t = now / 1000;
    const dt = Math.min(0.05, lastNow ? (now - lastNow) / 1000 : 0.016);
    lastNow = now;
    const f = dt * 60;

    // 0 at the top of the page, 1 once the hero is scrolled away
    const prog = Math.min(1, Math.max(0, window.scrollY / (h * 0.7)));
    const scat = prog * prog * (3 - 2 * prog);

    ctx.clearRect(0, 0, w, h);

    // 1) background dust
    drawDust(ctx, dust, t, f, w, h);

    // 2) signature: wanders, writes itself, then stays (drawn behind the face)
    signature.step(t, dt);
    signature.draw(ctx, 1 - scat);

    if (!released || !particles.length) return;

    if (needInit) {
      needInit = false;
      launched = true;
      for (let i = 0; i < particles.length; i++) {
        launch(particles[i], t + Math.random() * 0.7, 1.4 + Math.random() * 2.2);
      }
      reveal();
      window.__portraitReady = true;
      window.dispatchEvent(new Event("portrait-ready"));
    }

    // 3) face particles
    frame.t = t;
    frame.dt = dt;
    frame.f = f;
    frame.damp = Math.pow(0.86, f);
    frame.scat = scat;
    frame.w = w;
    frame.h = h;
    frame.sin08 = Math.sin(t * 0.8);
    frame.cos08 = Math.cos(t * 0.8);
    frame.sin05 = Math.sin(t * 0.5);
    frame.cos05 = Math.cos(t * 0.5);
    frame.sin07 = Math.sin(t * 0.7);
    frame.cos07 = Math.cos(t * 0.7);
    boxAroundSignature();

    for (let k = 0; k < shimmer.length; k++) {
      shimmer[k] = 0.92 + 0.08 * Math.sin(t * SHIMMER_SPEEDS[k] + SHIMMER_PHASES[k]);
    }
    const shrink = 1 - 0.55 * scat;

    let lastColor = "";
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      updateParticle(p, frame);
      if (p.c !== lastColor) {
        ctx.fillStyle = p.c;
        lastColor = p.c;
      }
      const s = p.s * shimmer[i & 7] * shrink;
      ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
    }
  };

  // ---------- image ----------
  const img = new Image();
  img.src = src;
  img.onerror = () => console.error("Portrait not found:", src);
  img.onload = () => {
    if (dead) return;
    bbox = findBounds(img);
    imgReady = true;
    build();
  };

  // ---------- events ----------
  const onMove = (e) => {
    const r = cv.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  };
  const onLeave = () => {
    mouse.x = mouse.y = -9999;
  };
  const onSignatureRelease = (e) => {
    signature.start(e.detail.points, e.detail.lineWidth, cv.getBoundingClientRect());
  };
  const onMenuToggle = (e) => {
    menuOpen = Boolean(e.detail && e.detail.open);
  };

  const resizeObserver = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const r = wrap.getBoundingClientRect();
      const small =
        Math.abs(r.width - w) < RESIZE_MIN_CHANGE && Math.abs(r.height - h) < RESIZE_MIN_CHANGE;
      if (small) {
        fitCanvas(r.width, r.height); // just refit the canvas, keep the particles
      } else {
        build();
      }
    }, RESIZE_DEBOUNCE_MS);
  });
  resizeObserver.observe(wrap);

  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  visibilityObserver.observe(wrap);

  window.addEventListener("pointermove", onMove);
  document.addEventListener("pointerleave", onLeave);
  window.addEventListener("signature-release", onSignatureRelease);
  window.addEventListener("menu-toggle", onMenuToggle);
  const stopIntro = onIntroDone(() => {
    released = true;
  });

  build();
  raf = requestAnimationFrame(tick);

  // ---------- stop ----------
  return () => {
    dead = true;
    window.__portraitReady = false;
    clearTimeout(revealTimer);
    clearTimeout(resizeTimer);
    cancelAnimationFrame(raf);
    img.onload = null;
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    window.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("signature-release", onSignatureRelease);
    window.removeEventListener("menu-toggle", onMenuToggle);
    stopIntro();
    signature.stop();
  };
}