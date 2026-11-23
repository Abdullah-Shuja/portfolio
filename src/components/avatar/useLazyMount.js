import { useEffect, useRef, useState } from 'react'

// `mounted` turns on early (mountMargin) so the model has time to load;
// `visible` turns on only when the element is near the screen (margin) and
// is used to pause rendering while it is far away.
export default function useLazyMount(margin = 200, mountMargin = margin) {
  const ref = useRef(null)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    const early = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setMounted(true)
      },
      { rootMargin: `${mountMargin}px` }
    )
    const near = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      rootMargin: `${margin}px`,
    })
    early.observe(el)
    near.observe(el)
    return () => {
      early.disconnect()
      near.disconnect()
    }
  }, [margin, mountMargin])

  return { ref, mounted, visible }
}