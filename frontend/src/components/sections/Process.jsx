import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { useRef } from 'react'
import { useContent } from '../../context/ContentProvider'
import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'
import SplitWords from '../ui/SplitWords'

export default function Process() {
  const steps = useContent('process')
  const { pricingNote } = useContent('business')
  const copy = useContent('sections').process
  const reduce = useReducedMotion()
  const listRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 60%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })

  return (
    <section id="process" aria-labelledby="process-title" className="section-y bg-ink">
      <div className="container-x grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-[clamp(3rem,7vw,8rem)]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SplitWords id="process-title" text={copy.heading} className="display-lg max-w-[10ch] text-bone" />
          <Reveal as="p" className="lead mt-8 max-w-[34ch] text-bone-2">
            {pricingNote}
          </Reveal>
        </div>

        <ol ref={listRef} className="relative">
          {/* progress line that fills as you scroll through the steps */}
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[1.3rem] w-px bg-bone/12 sm:left-[1.55rem]" />
          <motion.span
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[1.3rem] w-px origin-top bg-sindoor sm:left-[1.55rem]"
            style={{ scaleY: reduce ? 1 : progress }}
          />
          {steps.map((step, i) => (
            <Reveal as="li" key={step.id} delay={0.05} className="relative grid grid-cols-[auto_1fr] gap-5 pb-12 last:pb-0 sm:gap-8 sm:pb-16">
              <span className="relative z-10 grid size-[2.6rem] place-items-center rounded-full border border-bone/20 bg-ink text-bone sm:size-[3.1rem]">
                <Icon name={step.icon} className="size-5 sm:size-6" />
              </span>
              <div className="pt-1.5">
                <h3 className="text-[clamp(1.45rem,2.6vw,2.4rem)] font-[450] text-bone">
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-3 max-w-[44ch] text-bone-2">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
