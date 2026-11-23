// A small paper plane icon. Size and colour come from `className`.
export default function PaperPlane({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21 3 3 10.5l7 3 3 7z" />
      <path d="M10 13.5 21 3" />
    </svg>
  );
}