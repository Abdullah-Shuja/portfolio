// Shuffles the order of the projects.
export default function MixButton({ onClick }) {
  return (
    <div className="absolute inset-x-0 bottom-6 z-10 flex justify-center">
      <button
        onClick={onClick}
        className="w-intro flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-cream/80 transition-colors hover:text-gold"
      >
        <svg
          className="mix-icon h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 12a8 8 0 1 1-2.34-5.66" />
          <path d="M20 4v4h-4" />
        </svg>
        Mix
      </button>
    </div>
  );
}