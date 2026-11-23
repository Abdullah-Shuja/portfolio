import { contact } from "../../data/contact";
import { useLocalTime } from "../../hooks/useLocalTime";

// Location with live time, and social links beside the form.
export default function ContactInfo() {
  const socials = contact.socials.filter((s) => s.url);
  const time = useLocalTime("Asia/Karachi");

  return (
    <aside className="space-y-12">
      <div data-reveal>
        <p className="text-xs uppercase tracking-[0.2em] text-cream/50">Based in</p>
        <p className="mt-2 font-display text-3xl italic md:text-4xl">{contact.location}</p>
        <p className="mt-2 text-sm text-cream/60">Local time · {time}</p>
      </div>

      {socials.length > 0 && (
        <div data-reveal>
          <p className="text-xs uppercase tracking-[0.2em] text-cream/50">Elsewhere</p>
          <ul className="mt-3 space-y-2">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-3 font-display text-2xl italic transition-colors hover:text-gold md:text-3xl"
                >
                  {s.label}
                  <span
                    aria-hidden="true"
                    className="font-body text-base not-italic transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                  >
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}