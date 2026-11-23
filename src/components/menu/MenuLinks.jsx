import { NavLink } from "react-router-dom";
import { navLinks } from "../../data/navLinks";

// The big page links. Pointing at (or tabbing to) one tells the preview which page to show.
export default function MenuLinks({ onNavigate, onSelect }) {
  return (
    <nav className="menu-nav">
      {navLinks.map(({ to, label }, index) => (
        <div key={to} className="menu-item relative">
          <span className="menu-line absolute inset-x-0 top-0 h-px bg-cream/15" />
          <NavLink
            to={to}
            end
            onClick={onNavigate}
            onMouseEnter={() => onSelect(index)}
            onFocus={() => onSelect(index)}
            className={({ isActive }) =>
              `group flex items-center gap-4 py-2 transition-colors hover:text-gold md:gap-8 md:py-3 ${
                isActive ? "text-gold" : "text-cream"
              }`
            }
          >
            <span className="w-8 shrink-0 text-sm tracking-widest text-gold md:w-12 md:text-base">
              0{index + 1}
            </span>
            {/* the outer parts are only for the opening animation, the inner span only for hover */}
            <span className="block flex-1 overflow-hidden">
              <span className="menu-link block">
                <span className="block font-display text-[length:min(12vw,9vh)] italic leading-[1.1] transition-transform duration-500 ease-out group-hover:translate-x-4 md:text-[length:min(7vw,11vh)]">
                  {label}
                </span>
              </span>
            </span>
            <span className="hidden text-3xl opacity-0 transition-all duration-500 group-hover:translate-x-2 group-hover:opacity-100 md:block">
              →
            </span>
          </NavLink>
        </div>
      ))}
      <span className="menu-line block h-px bg-cream/15" />
    </nav>
  );
}