import { lazy, Suspense } from 'react'
import useLazyMount from '../avatar/useLazyMount'

const AvatarScene = lazy(() => import('../avatar/AvatarScene'))

// Camera is further away and higher so the raised hand is not cut off.
const WAVE_CAMERA = { position: [0, 1.5, 3.2], target: [0, 1.4, 0], fov: 30 }

export default function AboutWave({ className = 'h-[400px] w-[400px]' }) {
  const { ref, mounted, visible } = useLazyMount(100, 3000)
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reduced) return null

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={className}
      style={{
        maskImage: 'linear-gradient(to bottom, #000 72%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, #000 72%, transparent 100%)',
      }}
    >
      <Suspense fallback={null}>
        {mounted && (
          <AvatarScene active={visible} pose="wave" camera={WAVE_CAMERA} rotationY={0} />
        )}
      </Suspense>
    </div>
  )
}