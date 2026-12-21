import { motion, useReducedMotion } from 'motion/react'
import { useReveal } from '../../lib/useReveal'

/**
 * Heading whose words rise out of a mask one after another.
 * `instantOnPhones` skips the animation there, for headings close to the first screen.
 * Screen readers get the plain sentence via aria-label.
 */
export default function SplitWords({ text, as = 'h2', className = '', delay = 0, stagger = 0.06, animateOnMount = false, instantOnPhones = false, id }) {
  const reduce = useReducedMotion()
  const { phone, speed, viewport } = useReveal(0.5)
  const Tag = motion[as]
  const words = text.split(' ')
  const trigger = animateOnMount || (phone && instantOnPhones) ? { animate: 'show' } : { whileInView: 'show', viewport }

  return (
    <Tag id={id} className={className} aria-label={text} initial={reduce || (phone && instantOnPhones) ? false : 'hidden'} {...trigger}>
      {words.map((word, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-bottom">
          <motion.span
            className="inline-block will-change-transform"
            variants={{
              hidden: { y: '105%' },
              show: { y: '0%', transition: { duration: speed, ease: [0.16, 1, 0.3, 1], delay: (delay + i * stagger) * speed } },
            }}
          >
            {word}
          </motion.span>
          {i < words.length - 1 && '\u00a0'}
        </span>
      ))}
    </Tag>
  )
}
