export function introSeen() {
  try {
    return sessionStorage.getItem("intro-seen") === "1";
  } catch {
    return false;
  }
}

// Runs cb once: now if the intro was already seen, otherwise when the loader finishes.
export function onIntroDone(cb) {
  let called = false;
  const run = () => {
    if (called) return;
    called = true;
    cb();
  };

  if (introSeen()) {
    run();
    return () => {};
  }

  window.addEventListener("intro-done", run, { once: true });
  const timer = setTimeout(run, 7000); // safety fallback
  return () => {
    window.removeEventListener("intro-done", run);
    clearTimeout(timer);
  };
}
// Runs cb after the intro AND once the portrait has been built, so the heavy
// work never overlaps with the text animations.
export function onHeroReady(cb) {
  let called = false;
  let timer = 0;
  let raf = 0;

  const fire = () => {
    if (called) return;
    called = true;
    clearTimeout(timer);
    window.removeEventListener("portrait-ready", fire);
    raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(cb);
    });
  };

  const stop = onIntroDone(() => {
    if (called) return;
    if (window.__portraitReady) return fire();
    window.addEventListener("portrait-ready", fire);
    timer = setTimeout(fire, 2500);
  });

  return () => {
    called = true;
    stop();
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    window.removeEventListener("portrait-ready", fire);
  };
}