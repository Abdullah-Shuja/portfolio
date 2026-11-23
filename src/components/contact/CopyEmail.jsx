import { useEffect, useRef, useState } from "react";

const RESET_AFTER = 2000; // how long the message on the button stays visible (milliseconds)

// The email as big text. Each letter lifts on hover, and one button copies the address.
export default function CopyEmail({ email }) {
  const [status, setStatus] = useState("idle"); // "idle", "copied" or "failed"
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    let next = "copied";
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      next = "failed"; // the browser blocked copying
    }
    setStatus(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), RESET_AFTER);
  };

  const label = { idle: "Copy", copied: "Copied ✓", failed: "Could not copy" }[status];

  return (
    <div className="ch-fade mt-12 flex flex-wrap items-center gap-x-8 gap-y-5">
      <p className="break-all font-display text-2xl italic leading-tight md:text-5xl">
        {email.split("").map((letter, index) => (
          <span
            key={index}
            className="inline-block transition-[transform,color] duration-300 hover:-translate-y-2 hover:text-gold"
          >
            {letter}
          </span>
        ))}
      </p>
      <button
        type="button"
        onClick={copy}
        data-cursor
        aria-live="polite"
        className="rounded-full border border-cream/30 px-5 py-2 text-xs uppercase tracking-widest transition-colors hover:border-gold hover:text-gold"
      >
        {label}
      </button>
    </div>
  );
}