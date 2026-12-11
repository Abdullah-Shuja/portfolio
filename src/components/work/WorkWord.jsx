const FILL = '#0f1530'

// The big outlined word "WORK" in the corner of the Work page.
// `size` keeps the same scale the old version had (200 gives about 187px letters).
export default function WorkWord({ size = 200, className = '' }) {
  return (
    <p
      aria-hidden="true"
      className={`pointer-events-none font-sans font-bold ${className}`}
      style={{
        fontSize: size * 0.934,
        lineHeight: 0.8,
        color: FILL,
        WebkitTextStroke: '1px rgba(243, 239, 230, 0.35)',
      }}
    >
      WORK
    </p>
  )
}