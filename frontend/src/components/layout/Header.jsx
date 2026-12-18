import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
import { Phone, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useContent } from '../../context/ContentProvider'
import { telUrl, whatsappUrl } from '../../lib/contact'
import WhatsAppIcon from '../ui/WhatsAppIcon'
import Logo from './Logo'
import { useSmoothScroll } from './SmoothScroll'

export default function Header() {
  const navigation = useContent('navigation')
  const { contact } = useContent('business')
  const { scrollTo, lock, unlock } = useSmoothScroll()
  const { scrollY } = useScroll()
  const reduce = useReducedMotion()
  const [hidden, setHidden] = useState(false)
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const toggleRef = useRef(null)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setSolid(y > 40)
    setHidden(y > 400 && y > prev + 4 && !open)
    if (y < prev - 4) setHidden(false)
  })

  useEffect(() => {
    if (!open) return
    lock()
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      unlock()
      window.removeEventListener('keydown', onKey)
      toggleRef.current?.focus()
    }
  }, [open, lock, unlock])

  const go = (e, href) => {
    e.preventDefault()
    setOpen(false)
    // Wait for the menu to start closing so the scroll lock is released first.
    setTimeout(() => scrollTo(href), open ? 80 : 0)
  }

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        animate={{ y: hidden ? '-100%' : '0%' }}
        transition={{ duration: reduce ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <div
          className={`transition-[background-color,backdrop-filter,box-shadow] duration-500 ${
            solid && !open ? 'bg-ink/75 shadow-[0_1px_0_rgb(239_229_216/0.08)] backdrop-blur-xl' : 'bg-transparent'
          }`}
        >
          <nav aria-label="Main" className="container-x flex h-16 items-center justify-between gap-6 sm:h-20">
            <a href="#top" rel="home" onClick={(e) => go(e, '#top')} className="relative z-10 text-bone" aria-label="Himanshu Photography 25, home">
              <Logo />
            </a>

            <ul className="hidden items-center gap-[clamp(1.25rem,2.4vw,2.5rem)] lg:flex">
              {navigation.map((item) => (
                <li key={item.href}>
                  <a href={item.href} onClick={(e) => go(e, item.href)} className="link-underline py-2 text-[1.02rem] font-[460] text-bone/85 hover:text-bone">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="relative z-10 flex items-center gap-2 sm:gap-3">
              <a href={whatsappUrl(contact.whatsapp, 'Hi Himanshu, I would like to enquire about a shoot.')} target="_blank" rel="noreferrer" className="btn hidden min-h-11 px-4 text-[0.98rem] sm:inline-flex">
                <WhatsAppIcon className="size-[1.1rem]" />
                Book a shoot
              </a>
              <button
                ref={toggleRef}
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                className="grid size-11 place-items-center rounded-full text-bone lg:hidden"
              >
                <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
                {open ? (
                  <X className="size-6" aria-hidden="true" />
                ) : (
                  <span aria-hidden="true" className="flex w-6 flex-col gap-[5px]">
                    <span className="h-[1.5px] w-full bg-current" />
                    <span className="h-[1.5px] w-2/3 self-end bg-current" />
                  </span>
                )}
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-40 flex flex-col bg-ink-2 pt-20 lg:hidden"
            initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
            exit={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="container-x flex flex-1 flex-col justify-center gap-1 overflow-y-auto py-6">
              {navigation.map((item, i) => (
                <li key={item.href} className="overflow-hidden">
                  <motion.a
                    href={item.href}
                    onClick={(e) => go(e, item.href)}
                    className="block py-1.5 text-[clamp(2.4rem,11vw,4.5rem)] font-[440] leading-[1.05] tracking-[-0.035em] text-bone active:text-sindoor"
                    initial={reduce ? false : { y: '110%' }}
                    animate={{ y: '0%' }}
                    exit={reduce ? undefined : { y: '110%', transition: { duration: 0.3 } }}
                    transition={{ duration: 0.8, delay: 0.15 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {item.label}
                  </motion.a>
                </li>
              ))}
            </ul>
            <motion.div
              className="container-x grid grid-cols-2 gap-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.6 }}
            >
              <a href={telUrl(contact.phone)} className="btn btn-ghost text-bone">
                <Phone className="size-[1.1rem]" aria-hidden="true" /> Call
              </a>
              <a href={whatsappUrl(contact.whatsapp, 'Hi Himanshu, I would like to enquire about a shoot.')} target="_blank" rel="noreferrer" className="btn">
                <WhatsAppIcon className="size-[1.1rem]" /> WhatsApp
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
