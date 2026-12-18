import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useEffect, useState } from 'react'
import { useContent } from '../../context/ContentProvider'
import { whatsappUrl } from '../../lib/contact'
import WhatsAppIcon from '../ui/WhatsAppIcon'

/**
 * Round WhatsApp button that appears once the visitor scrolls past the opening.
 * It steps aside while any element marked data-hide-floating is on screen (the contact form, the footer),
 * so it never covers their own buttons and links.
 */
export default function FloatingWhatsApp() {
  const { contact } = useContent('business')
  const { scrollY } = useScroll()
  const [pastHero, setPastHero] = useState(false)
  const [covered, setCovered] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setPastHero(y > window.innerHeight * 0.8))

  useEffect(() => {
    const targets = document.querySelectorAll('[data-hide-floating]')
    if (!targets.length) return
    const visible = new Set()
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)))
      setCovered(visible.size > 0)
    })
    targets.forEach((t) => io.observe(t))
    return () => io.disconnect()
  }, [])

  const show = pastHero && !covered

  return (
    <AnimatePresence>
      {show && (
        <motion.a
          href={whatsappUrl(contact.whatsapp, 'Hi Himanshu, I would like to enquire about a shoot.')}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 grid size-14 place-items-center rounded-full bg-[#1f9d55] text-white shadow-[0_10px_30px_-8px_rgb(0_0_0/0.6)] sm:size-[3.75rem]"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 400, damping: 26 }}
        >
          <WhatsAppIcon className="size-7" />
        </motion.a>
      )}
    </AnimatePresence>
  )
}
