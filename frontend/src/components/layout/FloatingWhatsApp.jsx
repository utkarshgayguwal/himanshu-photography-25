import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useState } from 'react'
import { useContent } from '../../context/ContentProvider'
import { whatsappUrl } from '../../lib/contact'
import WhatsAppIcon from '../ui/WhatsAppIcon'

/** Round WhatsApp button that appears once the visitor scrolls past the opening. */
export default function FloatingWhatsApp() {
  const { contact } = useContent('business')
  const { scrollY } = useScroll()
  const [show, setShow] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setShow(y > window.innerHeight * 0.8))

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
