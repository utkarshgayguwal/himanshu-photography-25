import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { getImage } from '../../lib/media'
import { useSmoothScroll } from '../layout/SmoothScroll'

/**
 * Full-screen photo viewer.
 * Arrow keys / buttons / swipe to move, Escape or the close button to leave.
 * Focus returns to the photo that opened it.
 */
export default function Lightbox({ items, index, onClose, onIndex, labelOf }) {
  const { lock, unlock } = useSmoothScroll()
  const reduce = useReducedMotion()
  const closeRef = useRef(null)
  const [direction, setDirection] = useState(0)
  const open = index !== null && index !== undefined
  const item = open ? items[index] : null
  const data = item ? getImage(item.image) : null

  const go = useCallback(
    (step) => {
      if (!open) return
      setDirection(step)
      onIndex((index + step + items.length) % items.length)
    },
    [index, items.length, onIndex, open],
  )

  useEffect(() => {
    if (!open) return
    const opener = document.activeElement
    lock()
    closeRef.current?.focus()
    return () => {
      unlock()
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === 'Tab') {
        // keep focus inside the viewer
        const nodes = [...document.querySelectorAll('#lightbox button')]
        const first = nodes[0]
        const last = nodes.at(-1)
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, go, onClose])

  // Warm the cache for the neighbours so moving feels instant.
  useEffect(() => {
    if (!open) return
    ;[1, -1].forEach((s) => {
      const n = getImage(items[(index + s + items.length) % items.length]?.image)
      if (n) {
        const img = new Image()
        img.sizes = '100vw'
        img.srcset = n.srcSet
      }
    })
  }, [open, index, items])

  return (
    <AnimatePresence>
      {open && data && (
        <motion.div
          id="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-[60] flex flex-col bg-ink/97 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center justify-between gap-4 px-[clamp(1rem,3vw,2rem)] pt-[max(1rem,env(safe-area-inset-top))] pb-3 text-bone-2">
            <p className="text-[0.98rem] tabular-nums" aria-live="polite">
              <span className="text-bone">{labelOf?.(item.category)}</span>
              <span className="mx-2 opacity-50">·</span>
              {index + 1} of {items.length}
            </p>
            <button ref={closeRef} type="button" onClick={onClose} className="grid size-11 place-items-center rounded-full bg-bone/8 text-bone hover:bg-bone/15">
              <X className="size-6" aria-hidden="true" />
              <span className="sr-only">Close</span>
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-2 sm:px-16 lg:px-24">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.img
                key={item.id}
                src={data.src}
                srcSet={data.srcSet}
                sizes="100vw"
                alt={item.alt}
                width={data.width}
                height={data.height}
                custom={direction}
                className="h-auto max-h-full w-auto max-w-full touch-pan-y object-contain select-none"
                style={{ backgroundImage: `url(${data.blur})`, backgroundSize: 'cover' }}
                draggable="false"
                variants={{
                  enter: (d) => (reduce ? { opacity: 0 } : { x: d >= 0 ? 80 : -80, opacity: 0 }),
                  center: { x: 0, opacity: 1 },
                  exit: (d) => (reduce ? { opacity: 0 } : { x: d >= 0 ? -80 : 80, opacity: 0 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60 || info.velocity.x < -400) go(1)
                  else if (info.offset.x > 60 || info.velocity.x > 400) go(-1)
                }}
              />
            </AnimatePresence>

            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute left-2 hidden size-12 place-items-center rounded-full bg-bone/8 text-bone hover:bg-bone/15 sm:grid lg:left-6"
            >
              <ChevronLeft className="size-6" aria-hidden="true" />
              <span className="sr-only">Previous photo</span>
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute right-2 hidden size-12 place-items-center rounded-full bg-bone/8 text-bone hover:bg-bone/15 sm:grid lg:right-6"
            >
              <ChevronRight className="size-6" aria-hidden="true" />
              <span className="sr-only">Next photo</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 px-[clamp(1rem,3vw,2rem)] pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <p className="max-w-[60ch] text-[0.95rem] text-bone-2">{item.alt}</p>
            <div className="flex gap-2 sm:hidden">
              <button type="button" onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full bg-bone/8 text-bone">
                <ChevronLeft className="size-6" aria-hidden="true" />
                <span className="sr-only">Previous photo</span>
              </button>
              <button type="button" onClick={() => go(1)} className="grid size-11 place-items-center rounded-full bg-bone/8 text-bone">
                <ChevronRight className="size-6" aria-hidden="true" />
                <span className="sr-only">Next photo</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
