import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useContent } from '../../context/ContentProvider'
import { useSmoothScroll } from '../layout/SmoothScroll'
import Picture from '../ui/Picture'
import SplitWords from '../ui/SplitWords'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

function useMedia(query) {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

// Featured photos in page order, then any with a fixed place (featuredAt, 1-based) moved into it.
function stripOrder(items, max) {
  const featured = items.filter((i) => i.featured)
  const placed = featured.filter((i) => Number.isInteger(i.featuredAt)).sort((a, b) => a.featuredAt - b.featuredAt)
  const out = featured.filter((i) => !placed.includes(i))
  for (const item of placed) out.splice(Math.min(Math.max(item.featuredAt - 1, 0), out.length), 0, item)
  return out.slice(0, max)
}

function Frame({ item, label, index }) {
  // Alternate heights so the strip has a rhythm rather than a row of equal boxes.
  const tall = index % 3 !== 1
  return (
    <figure className="group shrink-0 snap-start">
      <div
        className={`overflow-hidden ${
          tall ? 'h-[62svh] max-h-[34rem] lg:h-[min(54svh,42rem)] lg:max-h-none' : 'h-[48svh] max-h-[27rem] lg:mt-[9svh] lg:h-[min(40svh,31rem)] lg:max-h-none'
        } aspect-[3/4]`}
      >
        <Picture
          image={item.image}
          alt={item.alt}
          fill
          sizes="(min-width: 1024px) 32vw, 75vw"
          imgClassName="transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
        />
      </div>
      <figcaption className="mt-3 flex items-baseline justify-between gap-4 text-[0.98rem]">
        <span className="text-bone">{label}</span>
      </figcaption>
    </figure>
  )
}

export default function Selected() {
  const { categories, items } = useContent('portfolio')
  const copy = useContent('sections').selected
  const { scrollTo } = useSmoothScroll()
  const reduce = useReducedMotion()
  const desktop = useMedia('(min-width: 1024px)')
  const pinned = desktop && !reduce

  const featured = useMemo(() => stripOrder(items, 10), [items])
  const labelOf = (id) => categories.find((c) => c.id === id)?.label ?? id

  const sectionRef = useRef(null)
  const trackRef = useRef(null)
  const [distance, setDistance] = useState(0)

  useIsoLayoutEffect(() => {
    if (!pinned) return
    const measure = () => {
      const track = trackRef.current
      if (track) setDistance(Math.max(0, track.scrollWidth - window.innerWidth))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(trackRef.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [pinned, featured.length])

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance])
  const progress = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  const heading = (
    <div className="container-x flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <SplitWords id="selected-title" text={copy.heading} className="display-md max-w-[16ch] text-bone" />
      <p className="max-w-[40ch] text-bone-2">
        {copy.intro}{' '}
        <a
          href="#work"
          onClick={(e) => {
            e.preventDefault()
            scrollTo('#work')
          }}
          className="text-bone underline decoration-bone/30 underline-offset-4 hover:decoration-bone"
        >
          {copy.link}
        </a>
      </p>
    </div>
  )

  if (!pinned) {
    return (
      <section id="selected" aria-labelledby="selected-title" className="section-y bg-ink">
        {heading}
        <div className="no-scrollbar mt-10 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto scroll-px-[clamp(1.15rem,4vw,4.5rem)] px-[clamp(1.15rem,4vw,4.5rem)] pb-2 sm:gap-5">
          {featured.map((item, i) => (
            <Frame key={item.id} item={item} label={labelOf(item.category)} index={i} />
          ))}
        </div>
      </section>
    )
  }

  return (
    <section
      ref={sectionRef}
      id="selected"
      aria-labelledby="selected-title"
      className="relative bg-ink"
      style={{ height: `calc(100svh + ${distance}px)` }}
    >
      <div className="sticky top-0 flex h-svh flex-col justify-center gap-[clamp(1.5rem,4svh,2.75rem)] overflow-hidden pt-16">
        {heading}
        <motion.div ref={trackRef} style={{ x }} className="flex w-max items-start gap-6 px-[clamp(1.15rem,4vw,4.5rem)] will-change-transform">
          {featured.map((item, i) => (
            <Frame key={item.id} item={item} label={labelOf(item.category)} index={i} />
          ))}
        </motion.div>
        <div className="container-x">
          <div className="h-px w-full bg-bone/12">
            <motion.div className="h-px bg-bone/70" style={{ width: progress }} />
          </div>
        </div>
      </div>
    </section>
  )
}
