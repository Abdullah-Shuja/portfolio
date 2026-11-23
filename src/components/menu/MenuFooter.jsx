import { contact } from "../../data/contact";
import { useLocalTime } from "../../hooks/useLocalTime";

// Bottom strip of the menu: email, live local time and a hint.
export default function MenuFooter() {
  const time = useLocalTime("Asia/Karachi");

  return (
    <div className="menu-fade relative mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-xs uppercase tracking-[0.2em] text-cream/60">
      <a href={`mailto:${contact.email}`} className="transition-colors hover:text-gold">
        {contact.email}
      </a>
      <span>Bahawalpur, Pakistan · {time}</span>
      <span className="hidden md:inline">Press Esc to close</span>
    </div>
  );
}