import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { useContent } from '../../context/ContentProvider'
import Counter from '../ui/Counter'
import Picture from '../ui/Picture'
import Reveal from '../ui/Reveal'
import SplitWords from '../ui/SplitWords'

export default function About() {
  const business = useContent('business')
  const { about, stats } = business
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const figureRef = useRef(null)
  // Watch the unclipped frame: a fully clipped element never counts as visible to the browser.
  const photoInView = useInView(figureRef, { once: true, amount: 0.2 })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-8%', '8%'])

  return (
    <section ref={ref} id="about" aria-labelledby="about-title" className="section-y bg-paper text-ink">
      <div className="container-x grid gap-12 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-[clamp(2.5rem,6vw,7rem)] lg:items-center">
        {/* Founder photo: revealed like a print coming out of the dark */}
        <figure ref={figureRef} className="relative mx-auto w-full max-w-[34rem] md:sticky md:top-24 md:self-start">
          <motion.div
            className="aspect-[4/5] overflow-hidden bg-paper-2"
            initial={reduce ? false : { clipPath: 'inset(0 0 100% 0)' }}
            animate={photoInView || reduce ? { clipPath: 'inset(0 0 0% 0)' } : undefined}
            transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
          >
            <motion.div style={{ y }} className="h-[116%] -translate-y-[8%]">
              <Picture image={business.founderImage} alt={business.founderImageAlt ?? business.owner} fill sizes="(min-width: 768px) 42vw, 92vw" position="50% 20%" />
            </motion.div>
          </motion.div>
          <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="text-[1.2rem] font-[560] tracking-[-0.015em]">{business.owner}</span>
            <span className="text-umber">{business.role}</span>
          </figcaption>
        </figure>

        <div>
          <SplitWords id="about-title" text={about.heading} className="display-lg max-w-[15ch]" />
          <div className="mt-8 space-y-5 sm:mt-10">
            {about.paragraphs.map((p, i) => (
              <Reveal as="p" key={i} delay={i * 0.08} className={i === 0 ? 'lead' : 'max-w-[56ch] text-umber'}>
                {p}
              </Reveal>
            ))}
          </div>

          {about.quote && (
            <Reveal as="blockquote" className="mt-10 border-l-2 border-sindoor pl-5 sm:mt-12">
              <p className="text-[clamp(1.3rem,2.1vw,1.85rem)] leading-[1.25] tracking-[-0.02em]">“{about.quote.text}”</p>
              <footer className="mt-3 text-umber">{about.quote.author}</footer>
            </Reveal>
          )}

          <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-ink/15 pt-8 sm:mt-14 xl:grid-cols-4">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.07} className="flex flex-col-reverse gap-1">
                <dt className="text-umber">{s.label}</dt>
                <dd className="text-[clamp(2.4rem,4.4vw,3.75rem)] font-[440] leading-none tracking-[-0.04em]">
                  <Counter value={s.value} decimals={s.decimals} suffix={s.suffix} />
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
