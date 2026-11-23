import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { navLinks } from "../../data/navLinks";
import { useMenuAnimation } from "../../hooks/useMenuAnimation";
import MenuLinks from "./MenuLinks";
import MenuPreview from "./MenuPreview";
import MenuFooter from "./MenuFooter";
function indexOfPage(pathname) {
  const found = navLinks.findIndex(({ to }) =>
    to === "/" ? pathname === "/" : pathname.startsWith(to)
  );
  return Math.max(0, found);
}

// Full-screen menu that wipes down from the top.
export default function MenuOverlay({ open, onClose }) {
  const root = useRef(null);
  const { pathname } = useLocation();
  const [activeIndex, setActiveIndex] = useState(() => indexOfPage(pathname));
  useMenuAnimation(root, open, onClose);
    useEffect(() => {
    window.dispatchEvent(new CustomEvent("menu-toggle", { detail: { open } }));
  }, [open]);

  // every time the menu opens, start from the page you are on
  // every time the menu opens, start from the page you are on
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setActiveIndex(indexOfPage(pathname));
  }

  return (
    <div
      ref={root}
      aria-hidden={!open}
      className="fixed inset-0 z-40 overflow-hidden bg-ink-2 px-6 pb-24 pt-24 md:px-10"
    >
      {/* soft glow that takes the colour of the page you point at */}
        <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-1/4 h-[60vmax] w-[60vmax] rounded-full opacity-25 transition-[background] duration-1000"
        style={{
          background: `radial-gradient(closest-side, ${navLinks[activeIndex].tint}, transparent)`,
        }}
      />

      <div className="relative grid h-full items-center gap-16 md:grid-cols-[1.4fr_1fr]">
        <MenuLinks onNavigate={onClose} onSelect={setActiveIndex} />
        <MenuPreview activeIndex={activeIndex} />
      </div>

      <MenuFooter />
    </div>
  );
}