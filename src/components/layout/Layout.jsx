import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import gsap from "gsap";
import Navbar from "./Navbar";
import MenuOverlay from "../menu/MenuOverlay";
import Cursor from "./Cursor";
import Loader from "./Loader";
import { getLenis } from "../../hooks/useLenis";
import { prefetchAvatar } from "../avatar/prefetchAvatar";


const titles = { "/": "Home", "/work": "Work", "/about": "About", "/contact": "Contact" };
const titleFor = (to) => {
  const p = to.split(/[?#]/)[0];
  if (titles[p]) return titles[p];
  if (p.startsWith("/work/")) return "Project";
  return "Abdullah";
};

const introSeen = () => {
  try {
    return sessionStorage.getItem("intro-seen") === "1";
  } catch {
    return false;
  }
};

export default function Layout() {
    // Download the avatar model in the background after the page has settled
  useEffect(() => {
    const id = setTimeout(prefetchAvatar, 300)
    return () => clearTimeout(id)
  }, [])
  const [open, setOpen] = useState(false);
  const [intro, setIntro] = useState(() => !introSeen());
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const curtain = useRef(null);
  const label = useRef(null);
  const line = useRef(null);
  const busy = useRef(false);

  // New page: close menu, scroll to top
  // New page: close the menu (done while rendering, not inside an effect)
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  // New page: scroll to top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Menu open: stop smooth scroll
  useEffect(() => {
    const lenis = getLenis();
    if (!lenis) return;
    open ? lenis.stop() : lenis.start();
  }, [open]);

  // Loader visible: lock scroll
  useEffect(() => {
    document.documentElement.style.overflow = intro ? "hidden" : "";
  }, [intro]);

  const go = (to) => {
    if (busy.current) return;
    if (to === pathname) {
      setOpen(false);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      navigate(to);
      return;
    }
    busy.current = true;
    label.current.textContent = titleFor(to);

    gsap
      .timeline()
      .set(curtain.current, { yPercent: 100, visibility: "visible" })
      .set(line.current, { scaleX: 0 })
      .to(curtain.current, { yPercent: 0, duration: 0.7, ease: "power4.inOut" })
      .to(line.current, { scaleX: 1, duration: 0.6, ease: "power3.inOut" }, "<0.3")
      .add(() => navigate(to))
      .to(curtain.current, { yPercent: -100, duration: 0.8, ease: "power4.inOut", delay: 0.3 })
      .set(curtain.current, { visibility: "hidden" })
      .add(() => {
        busy.current = false;
      });
  };

  // Catch every internal link click
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      e.preventDefault();
      e.stopPropagation();
      go(url.pathname + url.search + url.hash);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  });

  const finishIntro = () => {
    try {
      sessionStorage.setItem("intro-seen", "1");
    } catch {
      /* ignore */
    }
    setIntro(false);
    window.dispatchEvent(new Event("intro-done"));
  };

  return (
    <>
      <Cursor />
      {intro && <Loader onDone={finishIntro} />}
      <Navbar open={open} onToggle={() => setOpen((o) => !o)} />
      <MenuOverlay open={open} onClose={() => setOpen(false)} />
      <Outlet />

       <div
        ref={curtain}
        className="invisible fixed inset-0 z-[90] flex flex-col items-center justify-center gap-8 overflow-hidden bg-ink-2 text-cream"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[90vmax] w-[90vmax] -translate-x-1/2 -translate-y-1/2"
          style={{ background: "radial-gradient(closest-side, rgba(70, 90, 190, 0.35), transparent)" }}
        />
        <span
          ref={label}
          className="relative font-display text-[length:min(16vw,22vh)] italic leading-none"
        />
        <span ref={line} className="relative block h-px w-24 origin-left bg-gold" />
      </div>
    </>
  );
}