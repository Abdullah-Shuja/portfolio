import { useEffect, useRef } from 'react'

const AREA_PER_STAR = 10000 // one star per this many pixels
const MAX_STARS = 180
const FRAME_MS = 33 // about 30 fps, light enough for a weak laptop
const WARM_SHARE = 0.1 // a few stars are warm gold, the rest cool white-blue

export default function SpaceDust() {
  const canvas = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const cv = canvas.current
    const ctx = cv.getContext('2d')
    let w = 0
    let h = 0
    let stars = []
    let raf
    let last = performance.now()

    const build = () => {
      w = cv.width = window.innerWidth
      h = cv.height = window.innerHeight
      const count = Math.min(MAX_STARS, Math.round((w * h) / AREA_PER_STAR))
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: 0.2 + Math.random() * 0.8, // depth: 1 = near, 0.2 = far
        warm: Math.random() < WARM_SHARE,
        vx: 0, // extra velocity from bumping into the astronaut
        vy: 0,
      }))
    }

    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      if (now - last < FRAME_MS) return
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now

      ctx.clearRect(0, 0, w, h)
      const scroll = window.scrollY

      for (const p of stars) {
        // Slow drift, near stars move faster than far ones
        p.x += (-(8 + 22 * p.z)) * dt
        p.y += (3 * p.z) * dt

        if (p.x < -4) p.x = w + 4
        if (p.x > w + 4) p.x = -4
        p.y = ((p.y % h) + h) % h

        // Scroll parallax: near stars shift more than far ones
        const sx = p.x
        const sy = (((p.y - scroll * p.z * 0.35) % h) + h) % h


        const alpha = 0.25 + 0.6 * p.z
        const size = 0.9 + 1.8 * p.z
        ctx.fillStyle = p.warm
          ? `rgba(255, 226, 170, ${alpha})`
          : `rgba(214, 226, 255, ${alpha})`
        ctx.fillRect(sx, sy, size, size)
      }
    }

    build()
    raf = requestAnimationFrame(tick)

    let resizeTimer
    const onResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(build, 200)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(resizeTimer)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5]"
    />
  )
}