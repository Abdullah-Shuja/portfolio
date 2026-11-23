import { lazy, Suspense, useEffect, useRef } from 'react'
import useLazyMount from '../avatar/useLazyMount'

const AvatarScene = lazy(() => import('../avatar/AvatarScene'))

// Camera looks at his hips, far enough away that he can tumble without being cut off.
const FLOAT_CAMERA = { position: [0, 0, 5.2], target: [0, 0, 0], fov: 28 }
const SIZE = 340 // size of the (small) canvas that drifts around
const PAD = 16 // keeps the canvas away from the edges of the section

export default function HomeFloat() {
  const { ref, mounted, visible } = useLazyMount(100)
  const body = useRef(null)
  const motion = useRef({ scale: 1 }) // read by the avatar: closer / further away
  const startedAt = useRef(0)
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Drift: the small canvas moves with CSS (cheap), along a wandering path
  useEffect(() => {
    startedAt.current = performance.now()
    if (!visible || reduced) return
    let raf
    const tick = (now) => {
      const t = (now - startedAt.current) / 1000
      const area = ref.current
      const box = body.current
      if (area && box) {
        const w = Math.max(0, area.clientWidth - SIZE - PAD * 2)
        const h = Math.max(0, area.clientHeight - SIZE - PAD * 2)
        const x = PAD + (0.5 + 0.42 * Math.sin(t * 0.11) + 0.08 * Math.sin(t * 0.37 + 1)) * w
        const y = PAD + (0.5 + 0.36 * Math.sin(t * 0.17 + 2) + 0.1 * Math.sin(t * 0.43)) * h
        const s = 0.9 + 0.15 * Math.sin(t * 0.13 + 0.5) // closer / further away
        motion.current.scale = s
        box.style.transform = `translate3d(${x}px, ${y}px, 0)` // position only, no CSS scale
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { 
       cancelAnimationFrame(raf)
    }
  }, [visible, reduced, ref])

  if (reduced) return null

  return (
    <section ref={ref} aria-hidden="true" className="relative  z-[6] h-[90vh] w-full overflow-hidden">
      <div
        ref={body}
        className="absolute left-0 top-0 will-change-transform"
        style={{ width: SIZE, height: SIZE }}
      >
        <Suspense fallback={null}>
          {mounted && (
            <AvatarScene
              active={visible}
              pose="float"
              camera={FLOAT_CAMERA}
              fps={30}
              dpr={1}
              motion={motion}
            />
          )}
        </Suspense>
      </div>
    </section>
  )
}