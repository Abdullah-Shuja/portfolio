import { lazy, Suspense } from 'react'
import useLazyMount from '../avatar/useLazyMount'

const AvatarScene = lazy(() => import('../avatar/AvatarScene'))

// The camera is slightly above him so you can see his thighs and knees.
const CAMERA = { position: [0, 1.95, 4.3], target: [0, 1.3, 0], fov: 30 }
const VIEW_H = 2 * 4.3 * Math.tan((30 * Math.PI) / 360) // visible height at the avatar
const RING_INNER = 1.35 // inner width of the "O"
const RING_STROKE = 0.1 // thickness of the "O"
const RING_Z = 0.30 // legs come in front of the ring, arms stay behind it
const SEAT_Y = 0.84 // height of his seat, measured from the sole of his feet
const FILL = '#0f1530'
const EDGE = '#3b4160'

// The "O" is a flat ring placed in 3D, so depth is correct: his legs hang in
// front of it and his arms disappear behind it.
function Hoop() {
  const inner = RING_INNER / 2
  const outer = RING_INNER / 2 + RING_STROKE
  return (
    <group position={[0, SEAT_Y + RING_INNER / 2, RING_Z]}>
      {/* thin light edge, slightly bigger and behind */}
      <mesh position={[0, 0, -0.002]}>
        <ringGeometry args={[inner - 0.009, outer + 0.009, 72]} />
        <meshBasicMaterial color={EDGE} />
      </mesh>
      <mesh>
        <ringGeometry args={[inner, outer, 72]} />
        <meshBasicMaterial color={FILL} />
      </mesh>
    </group>
  )
}

// The word "WORK" where the "O" is a ring with the avatar sitting in it.
// `size` is the width of the avatar canvas in pixels; everything scales with it.
export default function WorkWord({ size = 200, className = '' }) {
  const { ref, mounted, visible } = useLazyMount()
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const unit = size / VIEW_H // pixels per avatar unit
  const outer = (RING_INNER + RING_STROKE * 2) * unit // outer diameter of the ring
  // Distance from the bottom of the canvas up to the bottom of the ring
  const belowRing = (SEAT_Y - RING_STROKE - (1.3 - VIEW_H / 2)) * unit
  const fontSize = outer / 0.72 // letters as tall as the ring

  const letter = {
    fontSize,
    lineHeight: 0.8,
    color: FILL,
    WebkitTextStroke: '1px rgba(243, 239, 230, 0.35)',
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex items-end font-sans font-bold ${className}`}
    >
      <span style={letter}>W</span>

      <div
        ref={ref}
        className="relative shrink-0"
        style={{
          width: size,
          height: size,
          // pull the box in so the ring sits right next to the letters,
          // and let the legs hang below the baseline
          margin: `0 ${-(size - outer) / 2 + 6}px ${-belowRing}px`,
        }}
      >
        {!reduced && (
          <Suspense fallback={null}>
            {mounted && (
              <AvatarScene
                active={visible}
                pose="sit"
                camera={CAMERA}
                rotationY={0}
                dpr={[1, 2]}
              >
                <Hoop />
              </AvatarScene>
            )}
          </Suspense>
        )}
      </div>

      <span style={letter}>RK</span>
    </div>
  )
}