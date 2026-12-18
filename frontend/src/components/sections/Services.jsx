import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useContent } from '../../context/ContentProvider'
import { getImage } from '../../lib/media'
import Icon from '../ui/Icon'
import Picture from '../ui/Picture'
import Reveal from '../ui/Reveal'
import SplitWords from '../ui/SplitWords'

/** Shown instead of a photo for services without one (drone): a flight path drawn over a field. */
function FlightArt({ className = '' }) {
  const reduce = useReducedMotion()
  return (
    <div className={`relative grid place-items-center overflow-hidden bg-umber text-bone ${className}`}>
      <svg viewBox="0 0 300 400" className="absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="fields" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
            <path d="M0 0h40v40" fill="none" stroke="currentColor" strokeOpacity=".12" />
          </pattern>
        </defs>
        <rect width="300" height="400" fill="url(#fields)" />
        <motion.path
          d="M30 360 C 80 250, 230 300, 220 190 S 90 120, 150 40"
          fill="none"
          stroke="var(--color-zari)"
          strokeWidth="2"
          strokeDasharray="6 8"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
        />
        <circle cx="30" cy="360" r="5" fill="var(--color-sindoor)" />
      </svg>
      <motion.div
        className="relative"
        animate={reduce ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Icon name="Plane" className="size-14 -rotate-45 text-bone" />
      </motion.div>
    </div>
  )
}

function ServiceMedia({ service, className, sizes, style }) {
  if (!service.image) return <FlightArt className={className} />
  return <Picture image={service.image} alt="" fill sizes={sizes} className={className} style={style} />
}

/** Width / height of a service's photo, so the open row can show it uncropped on larger screens. */
const ratioOf = (service) => {
  const img = getImage(service.image)
  return img ? `${img.width} / ${img.height}` : '3 / 4'
}

function useFinePointer() {
  const [fine, setFine] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)')
    setFine(mq.matches)
    const on = () => setFine(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return fine
}

export default function Services() {
  const services = useContent('services').filter((s) => s.visible !== false)
  const copy = useContent('sections').services
  const reduce = useReducedMotion()
  const fine = useFinePointer()
  const [hovered, setHovered] = useState(null)
  const [open, setOpen] = useState(null)

  // Cursor-following preview (laptops and desktops only)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const x = useSpring(mx, { stiffness: 260, damping: 30, mass: 0.6 })
  const y = useSpring(my, { stiffness: 260, damping: 30, mass: 0.6 })
  const active = services.find((s) => s.id === hovered)

  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="section-y relative bg-paper text-ink"
      onPointerMove={(e) => {
        mx.set(e.clientX)
        my.set(e.clientY)
      }}
    >
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,28rem)] lg:items-end">
          <SplitWords id="services-title" text={copy.heading} className="display-lg" />
          <Reveal as="p" className="lead text-umber">
            {copy.intro}
          </Reveal>
        </div>

        <ul className="mt-12 border-t border-ink/15 sm:mt-16" onPointerLeave={() => setHovered(null)}>
          {services.map((service, i) => {
            const expanded = open === service.id
            return (
              <Reveal as="li" key={service.id} delay={Math.min(i, 4) * 0.04} amount={0.4} className="border-b border-ink/15">
                <button
                  type="button"
                  className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-2 py-5 text-left sm:gap-x-6 sm:py-7 lg:grid-cols-[3rem_minmax(0,1.1fr)_minmax(0,1fr)_auto] lg:py-8"
                  aria-expanded={expanded}
                  aria-controls={`service-${service.id}`}
                  onClick={() => setOpen(expanded ? null : service.id)}
                  onPointerEnter={() => fine && setHovered(service.id)}
                >
                  <Icon name={service.icon} className="size-6 text-sindoor sm:size-7" />
                  <span className="flex min-w-0 flex-wrap items-baseline gap-x-3 break-words text-[clamp(1.4rem,3.2vw,2.9rem)] font-[440] leading-[1.05] tracking-[-0.03em] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] lg:group-hover:translate-x-3">
                    {service.title}
                    {service.isNew && <span className="text-[0.95rem] font-[560] tracking-normal text-sindoor">New</span>}
                  </span>
                  <span className="hidden text-umber lg:block">{service.summary}</span>
                  <span
                    aria-hidden="true"
                    className={`grid size-10 place-items-center rounded-full border border-ink/20 transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:border-ink group-hover:bg-ink group-hover:text-paper ${
                      expanded ? 'rotate-45 bg-ink text-paper' : ''
                    }`}
                  >
                    <Plus className="size-5" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      id={`service-${service.id}`}
                      initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduce ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-6 pb-8 sm:grid-cols-[minmax(0,15rem)_1fr] sm:gap-8 lg:grid-cols-[3rem_minmax(0,1.1fr)_minmax(0,1fr)_auto] lg:pb-10">
                        <div className="hidden lg:block" />
                        <ServiceMedia
                          service={service}
                          sizes="(min-width: 640px) 15rem, 90vw"
                          className="aspect-[4/3] w-full sm:aspect-(--ratio) lg:max-w-[15rem]"
                          style={{ '--ratio': ratioOf(service) }}
                        />
                        <div className="space-y-4">
                          <p className="text-[1.08rem] lg:hidden">{service.summary}</p>
                          <ul className="flex flex-wrap gap-2">
                            {service.includes.map((inc) => (
                              <li key={inc} className="rounded-full border border-ink/15 px-3.5 py-1.5 text-[0.95rem] text-umber">
                                {inc}
                              </li>
                            ))}
                          </ul>
                          {service.note && <p className="max-w-[46ch] text-[0.95rem] text-umber/85">{service.note}</p>}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            )
          })}
        </ul>
      </div>

      {/* Floating preview that follows the cursor */}
      {fine && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-30 ml-10 w-[15rem] -translate-y-1/2"
          style={{ x, y, aspectRatio: active ? ratioOf(active) : '3 / 4' }}
          initial={false}
          animate={{ opacity: active && !open ? 1 : 0, scale: active && !open ? 1 : 0.85, rotate: active && !open ? -3 : 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <AnimatePresence mode="popLayout">
            {active && (
              <motion.div
                key={active.id}
                className="absolute inset-0 overflow-hidden shadow-[0_30px_60px_-20px_rgb(15_11_10/0.55)]"
                initial={{ clipPath: 'inset(100% 0 0 0)' }}
                animate={{ clipPath: 'inset(0% 0 0 0)' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <ServiceMedia service={active} sizes="15rem" className="h-full w-full" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  )
}
