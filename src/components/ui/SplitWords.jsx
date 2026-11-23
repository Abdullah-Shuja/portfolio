export default function SplitWords({ text, className = "" }) {
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-top">
          <span className="word inline-block">{w}&nbsp;</span>
        </span>
      ))}
    </span>
  );
}