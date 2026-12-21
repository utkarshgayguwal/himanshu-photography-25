import { motion, useReducedMotion } from 'motion/react'
import { useReveal } from '../../lib/useReveal'

/** Fades and lifts its children into place the first time they scroll into view. */
export default function Reveal({ children, delay = 0, y = 28, as = 'div', className = '', amount = 0.25, ...rest }) {
  const reduce = useReducedMotion()
  const { phone, speed, viewport } = useReveal(amount)
  const Tag = motion[as] ?? motion.div
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport}
      transition={{ duration: 0.9 * speed, delay: phone ? 0 : delay, ease: [0.16, 1, 0.3, 1] }}
      {...rest}
    >
      {children}
    </Tag>
  )
}
