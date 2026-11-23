import { contact } from "../../data/contact";

// Small side column of the menu: a short invitation and how to reach me.
export default function MenuInfo() {
  return (
    <aside className="hidden flex-col justify-center gap-10 border-l border-cream/15 pl-12 md:flex">
      <div className="menu-info">
        <p className="mb-3 text-xs uppercase tracking-[0.25em] text-cream/50">Let&apos;s talk</p>
        <a
          href={`mailto:${contact.email}`}
          className="font-display text-3xl italic text-cream transition-colors hover:text-gold"
        >
          {contact.email}
        </a>
      </div>
      <div className="menu-info">
        <p className="mb-3 text-xs uppercase tracking-[0.25em] text-cream/50">Based in</p>
        <p className="text-lg text-cream/90">{contact.location}</p>
      </div>
      <div className="menu-info">
        <p className="mb-3 text-xs uppercase tracking-[0.25em] text-cream/50">Currently</p>
        <p className="max-w-xs text-lg leading-relaxed text-cream/90">
          BSCS student, building animated front-end projects with React.
        </p>
      </div>
    </aside>
  );
}