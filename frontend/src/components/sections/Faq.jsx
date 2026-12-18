import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useContent } from '../../context/ContentProvider'
import Reveal from '../ui/Reveal'
import SplitWords from '../ui/SplitWords'

export default function Faq() {
  const faqs = useContent('faqs')
  const copy = useContent('sections').faq
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(faqs[0]?.id ?? null)

  return (
    <section id="faq" aria-labelledby="faq-title" className="section-y bg-ink-2">
      <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-[clamp(3rem,7vw,8rem)]">
        <SplitWords id="faq-title" text={copy.heading} className="display-md max-w-[11ch] text-bone lg:sticky lg:top-28 lg:self-start" />
        <ul className="border-t border-bone/12">
          {faqs.map((faq) => {
            const expanded = open === faq.id
            return (
              <Reveal as="li" key={faq.id} amount={0.5} className="border-b border-bone/12">
                <h3>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`faq-${faq.id}`}
                    onClick={() => setOpen(expanded ? null : faq.id)}
                    className="group flex w-full items-center justify-between gap-6 py-5 text-left text-[clamp(1.15rem,1.7vw,1.5rem)] font-[470] tracking-[-0.015em] text-bone sm:py-6"
                  >
                    {faq.question}
                    <span
                      aria-hidden="true"
                      className={`grid size-9 shrink-0 place-items-center rounded-full border border-bone/20 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:border-bone/50 ${expanded ? 'rotate-45' : ''}`}
                    >
                      <Plus className="size-4" />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      id={`faq-${faq.id}`}
                      initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduce ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[60ch] pr-12 pb-6 text-bone-2">{faq.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
