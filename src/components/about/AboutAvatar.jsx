import { lazy, Suspense } from 'react'
import useLazyMount from '../avatar/useLazyMount'

const AvatarScene = lazy(() => import('../avatar/AvatarScene'))

// Bust avatar that fades out at the bottom. Size is controlled by className.
export default function AboutAvatar({
  fallbackSrc = '/abdullah.jpg',
  className = 'h-[460px] w-full max-w-[420px]',
}) {
  const { ref, mounted, visible } = useLazyMount()
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return (
    <div
      ref={ref}
      className={`relative ${className}`}
      style={{
        maskImage: 'linear-gradient(to bottom, #000 70%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, #000 70%, transparent 100%)',
      }}
    >
      {reduced ? (
        <img src={fallbackSrc} alt="Abdullah" className="h-full w-full object-cover" />
      ) : (
        <Suspense fallback={null}>
          {mounted && <AvatarScene active={visible} />}
        </Suspense>
      )}
    </div>
  )
}