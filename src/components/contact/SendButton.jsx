import PaperPlane from "./PaperPlane";

// The submit button. The plane leans forward on hover.
export default function SendButton({ sending }) {
  return (
    <button
      type="submit"
      disabled={sending}
      className="group inline-flex items-center gap-3 rounded-full border border-gold px-8 py-3 text-xs uppercase tracking-widest text-gold transition-colors hover:bg-gold hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
    >
      {sending ? "Sending..." : "Send message"}
      <PaperPlane
        className={`h-4 w-4 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 ${
          sending ? "animate-pulse" : ""
        }`}
      />
    </button>
  );
}