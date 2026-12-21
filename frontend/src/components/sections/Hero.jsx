import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowDown, Star } from 'lucide-react'
import { useRef } from 'react'
import { useContent } from '../../context/ContentProvider'
import { telUrl, whatsappUrl } from '../../lib/contact'
import { HERO_SIZES } from '../../lib/heroSizes'
import { useMedia } from '../../lib/useMedia'
import { useSmoothScroll } from '../layout/SmoothScroll'
import Picture from '../ui/Picture'
import WhatsAppIcon from '../ui/WhatsAppIcon'

const EASE = [0.16, 1, 0.3, 1]

// Opening animation, in seconds. Phones get a short one: everything is readable almost at once.
const TIMING = {
  phone: {
    letters: { duration: 0.6, delay: 0, stagger: 0.02 },
    rating: { duration: 0.4, delay: 0.05 },
    headline: { duration: 0.4, delay: 0.08 },
    subline: { duration: 0.4, delay: 0.12 },
    actions: { duration: 0.4, delay: 0.16 },
    sill: { duration: 0.4, delay: 0.2 },
    photo: { duration: 0.9, delay: 0 },
  },
  wide: {
    letters: { duration: 1.1, delay: 0.35, stagger: 0.045 },
    rating: { duration: 0.9, delay: 0.8 },
    headline: { duration: 1, delay: 0.9 },
    subline: { duration: 1, delay: 1.02 },
    actions: { duration: 1, delay: 1.14 },
    sill: { duration: 1, delay: 1.35 },
    photo: { duration: 2.2, delay: 0.1 },
  },
}

function Rating({ summary, href, className = '' }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={`items-center gap-2 hover:text-bone ${className}`}>
      <span className="flex text-zari" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className="size-4 fill-current" strokeWidth={0} />
        ))}
      </span>
      <span>
        <span className="font-[600] text-bone">{summary.rating.toFixed(1)}</span> from {summary.count} Google reviews
      </span>
    </a>
  )
}

function Name({ text, vertical, reduce, timing }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block whitespace-nowrap"
      style={vertical ? { writingMode: 'vertical-rl', transform: 'rotate(180deg)' } : undefined}
    >
      {[...text].map((ch, i) => (
        <span key={i} className="inline-block overflow-hidden">
          <motion.span
            className="inline-block"
            initial={reduce ? false : vertical ? { x: '110%' } : { y: '110%' }}
            animate={vertical ? { x: '0%' } : { y: '0%' }}
            transition={{ duration: timing.duration, delay: timing.delay + i * timing.stagger, ease: EASE }}
          >
            {ch}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

export default function Hero() {
  const business = useContent('business')
  const copy = useContent('sections').hero
  const { summary } = useContent('testimonials')
  const { scrollTo } = useSmoothScroll()
  const reduce = useReducedMotion()
  const phone = useMedia('(max-width: 767px)')
  const time = phone ? TIMING.phone : TIMING.wide
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '14%'])
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.08])
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-18%'])

  const enquiry = whatsappUrl(business.contact.whatsapp, 'Hi Himanshu, I would like to enquire about a shoot.')

  return (
    <section ref={ref} id="top" className="grain relative isolate overflow-hidden bg-ink pt-20 sm:pt-24 lg:pt-28">
      {/* warm light spill from the photo into the dark margin */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-[20%] top-[10%] -z-10 h-[70%] w-[70%] rounded-full bg-sindoor/15 blur-[120px]" />

      <div className="container-x grid gap-x-[clamp(1rem,2.2vw,2.5rem)] gap-y-6 pb-6 md:grid-cols-2 lg:min-h-[calc(100svh-7rem)] lg:grid-cols-[auto_minmax(0,0.95fr)_minmax(0,1.25fr)] lg:grid-rows-[1fr_auto] lg:pb-8">
        {/* Name: across the top on phones and tablets, up the door frame on laptops */}
        <h1 className="relative leading-none md:col-span-full lg:col-span-1 lg:row-span-1 lg:self-end">
          <span className="sr-only">{business.name}: {business.tagline}</span>
          <motion.span style={{ y: textY }} className="block lg:hidden">
            <span className="block font-display text-[clamp(3.8rem,21vw,11rem)] font-medium tracking-[-0.02em] leading-[0.85] text-bone">
              <Name text={business.shortName} reduce={reduce} timing={time.letters} />
            </span>
          </motion.span>
          <span className="hidden font-display text-[clamp(4.8rem,min(9.6vw,13.5svh),12rem)] font-medium leading-[0.8] tracking-[-0.015em] text-bone lg:block">
            <Name text={business.shortName} vertical reduce={reduce} timing={time.letters} />
          </span>
        </h1>

        {/* His strongest proof, kept on the first screen of phones and tablets */}
        <motion.div
          className="order-1 -mt-2 text-[0.98rem] text-bone-2 md:col-span-full lg:hidden"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...time.rating, ease: EASE }}
        >
          <Rating summary={summary} href={business.links.googleReviews} className="inline-flex" />
        </motion.div>

        {/* Context and action */}
        <motion.div style={{ y: textY }} className="order-3 flex flex-col justify-end gap-5 sm:gap-7 md:order-2 md:pb-2 lg:order-none lg:pb-[6svh]">
          <motion.p
            className="max-w-[30ch] text-[clamp(1.35rem,2.4vw,2.35rem)] font-[440] leading-[1.12] tracking-[-0.02em] text-bone"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...time.headline, ease: EASE }}
          >
            {copy.headline}
          </motion.p>
          <motion.p
            className="max-w-[38ch] text-bone-2"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...time.subline, ease: EASE }}
          >
            {copy.subline}
          </motion.p>
          <motion.div
            className="flex flex-wrap items-center gap-3"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...time.actions, ease: EASE }}
          >
            <a href={enquiry} target="_blank" rel="noreferrer" className="btn">
              <WhatsAppIcon className="size-[1.15rem]" />
              {copy.primaryAction}
            </a>
            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault()
                scrollTo('#work')
              }}
              className="btn btn-ghost text-bone"
            >
              {copy.secondaryAction}
            </a>
          </motion.div>
        </motion.div>

        {/* The doorway. On phones it is there from the start (blurred, then sharp) instead of wiping open. */}
        <motion.div
          className="relative order-2 overflow-hidden md:order-3 lg:order-none lg:row-span-2 lg:min-h-[30rem] lg:self-stretch"
          initial={reduce || phone ? false : { clipPath: 'inset(100% 0% 0% 0%)' }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          transition={{ duration: 1.5, delay: 0.1, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.div
            style={{ y: imageY, scale: imageScale }}
            className="h-[min(46svh,112vw)] min-h-[17rem] sm:h-[min(62svh,90vw)] md:h-[min(58svh,40rem)] lg:absolute lg:inset-0 lg:h-auto lg:min-h-0"
            initial={reduce ? false : { scale: phone ? 1.08 : 1.25 }}
            animate={{ scale: 1 }}
            transition={{ ...time.photo, ease: EASE }}
          >
            <Picture
              image={business.heroImage}
              alt={business.heroImageAlt ?? ''}
              sizes={HERO_SIZES}
              fill
              priority
              position="50% 30%"
            />
          </motion.div>
        </motion.div>

        {/* The sill: name of the place at one end, the way in at the other */}
        <motion.div
          className="order-4 col-span-full flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-bone/12 pt-4 text-[0.98rem] text-bone-2 lg:order-none lg:col-span-2"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={time.sill}
        >
          <Rating summary={summary} href={business.links.googleReviews} className="hidden lg:inline-flex" />
          <a href={telUrl(business.contact.phone)} className="link-underline hover:text-bone">
            {business.contact.phoneDisplay}
          </a>
          <a
            href="#selected"
            onClick={(e) => {
              e.preventDefault()
              scrollTo('#selected')
            }}
            className="hidden items-center gap-2 hover:text-bone sm:inline-flex"
          >
            Scroll
            <motion.span animate={reduce ? undefined : { y: [0, 5, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
              <ArrowDown className="size-4" aria-hidden="true" />
            </motion.span>
          </a>
        </motion.div>
      </div>
    </section>
  )
}
