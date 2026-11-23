import { Link } from "react-router-dom";

// Fixed top bar: logo on the left, menu button on the right.
export default function Navbar({ open, onToggle }) {
  const line = "absolute left-0 h-px bg-current transition-all duration-500 ease-out";

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-5 text-cream md:px-10">
      <Link to="/" className="font-display text-2xl italic">
        Abdullah
      </Link>
      <button
        onClick={onToggle}
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        className="group flex items-center gap-3"
      >
        <span className="text-sm font-semibold uppercase tracking-[0.2em]">
          {open ? "Close" : "Menu"}
        </span>
        <span className="relative block h-3 w-6">
          <span className={`${line} ${open ? "top-[5px] w-6 rotate-45" : "top-0 w-6"}`} />
          <span
            className={`${line} ${
              open ? "top-[5px] w-6 -rotate-45" : "top-[11px] w-4 group-hover:w-6"
            }`}
          />
        </span>
      </button>
    </header>
  );
}