import Lenis from 'lenis'
import { createContext, useCallback, useContext, useEffect, useRef } from 'react'

const ScrollContext = createContext({ scrollTo: () => {}, lock: () => {}, unlock: () => {} })

/** Smooth wheel scrolling on desktop. Native scrolling on touch and for reduced motion. */
export function SmoothScroll({ children }) {
  const lenisRef = useRef(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true })
    lenisRef.current = lenis
    let frame
    const raf = (time) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(frame)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  const scrollTo = useCallback((target) => {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    if (!el) return
    // Where it stops is set in CSS (scroll-padding / scroll-margin), which Lenis and the browser both follow.
    if (lenisRef.current) lenisRef.current.scrollTo(el)
    else el.scrollIntoView({ block: 'start' })
    if (el instanceof HTMLElement) {
      el.setAttribute('tabindex', '-1')
      el.focus({ preventScroll: true })
    }
  }, [])

  const lock = useCallback(() => {
    lenisRef.current?.stop()
    document.documentElement.style.overflow = 'hidden'
  }, [])
  const unlock = useCallback(() => {
    lenisRef.current?.start()
    document.documentElement.style.overflow = ''
  }, [])

  return <ScrollContext.Provider value={{ scrollTo, lock, unlock }}>{children}</ScrollContext.Provider>
}

export const useSmoothScroll = () => useContext(ScrollContext)
