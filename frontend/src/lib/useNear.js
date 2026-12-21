import { useEffect, useState } from 'react'

/**
 * Turns true once an element is close to the screen, so its media can start loading before it is seen.
 * Waits for the first screen to finish loading, so nothing further down competes with it.
 */
export function useNear(ref, margin = '1000px 0px') {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: margin })
    const start = () => io.observe(el)
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      window.removeEventListener('load', start)
      io.disconnect()
    }
  }, [ref, margin, near])
  return near
}
