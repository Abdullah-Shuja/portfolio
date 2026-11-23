import { certificates } from "../../data/certificates";
import { palettes } from "../work/palettes";
import TiltCard from "../ui/TiltCard";

// Certificates on 3D cards. A gradient shows until the picture file exists.
export default function AboutCertificates() {
  if (certificates.length === 0) return null;

  return (
    <section className="border-t border-cream/15 px-6 py-16 md:px-10 md:py-28  relative">
      <div className="grid gap-12 md:grid-cols-[1fr_1.4fr] md:items-center">
        <div data-reveal>
          <p className="mb-6 text-xs uppercase tracking-[0.25em] text-cream/50">Certificates</p>
          <h2 className="font-display text-5xl italic leading-none md:text-7xl">Recognition</h2>
          <p className="mt-5 max-w-sm leading-relaxed text-cream/70">
            Certificates and recognition I have received so far.
          </p>
        </div>

        <div data-reveal className="grid gap-8 sm:grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
          {certificates.map((cert, index) => (
            <TiltCard key={cert.title} className="overflow-hidden rounded-xl ring-1 ring-white/10">
              <div
                className="relative aspect-[4/3]"
                style={{ background: palettes[(index + 3) % palettes.length] }}
              >
                <img
                  src={cert.image}
                  alt={cert.title}
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
              <div className="bg-ink-2 p-5">
                <h3 className="font-display text-xl italic md:text-2xl">{cert.title}</h3>
                {(cert.issuer || cert.year) && (
                  <p className="mt-1 text-sm text-cream/60">
                    {[cert.issuer, cert.year].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
}