// A heading whose letters can rise one by one. Animate the `.title-letter` elements.
export default function SplitTitle({ text, className = "" }) {
  return (
    <h1 aria-label={text} className={className}>
      {text.split(" ").map((word, wi) => (
        <span
          key={wi}
          aria-hidden="true"
          className="mr-[0.25em] inline-block overflow-hidden pb-[0.12em] align-bottom"
        >
          {[...word].map((letter, i) => (
            <span key={i} className="title-letter inline-block">
              {letter}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}