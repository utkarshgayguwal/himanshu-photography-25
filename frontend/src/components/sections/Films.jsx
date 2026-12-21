import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, Play, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useContent } from '../../context/ContentProvider'
import { formatDuration, getReel } from '../../lib/media'
import { useNear } from '../../lib/useNear'
import { useSmoothScroll } from '../layout/SmoothScroll'
import Reveal from '../ui/Reveal'
import SplitWords from '../ui/SplitWords'

const saveData = () => typeof navigator !== 'undefined' && navigator.connection?.saveData

/** Card that plays a short muted loop while it is on screen. */
function FilmCard({ reel, near, onOpen }) {
  const media = getReel(reel.video)
  const videoRef = useRef(null)
  const reduce = useReducedMotion()
  const [hasPlayed, setHasPlayed] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video || reduce || saveData()) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().then(() => setHasPlayed(true)).catch(() => {})
        } else video.pause()
      },
      { threshold: 0.55 },
    )
    io.observe(video)
    return () => io.disconnect()
  }, [reduce])

  if (!media) return null
  return (
    <div className="shrink-0 snap-start">
      <button
        type="button"
        onClick={() => onOpen(reel)}
        className="group relative block h-[min(72svh,36rem)] overflow-hidden bg-ink-3 text-left sm:h-[min(68svh,34rem)] lg:h-[min(72svh,40rem)]"
        style={{
          aspectRatio: `${media.width} / ${media.height}`,
          backgroundImage: media.blur ? `url(${media.blur})` : undefined,
          backgroundSize: 'cover',
        }}
        aria-label={`Play ${reel.title}${media.duration ? `, ${formatDuration(media.duration)}` : ''}`}
      >
        {near && (
          <img
            src={media.poster}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${hasPlayed ? 'opacity-0' : 'opacity-100'}`}
          />
        )}
        <video
          ref={videoRef}
          src={media.preview}
          muted
          loop
          playsInline
          preload="none"
          poster={near ? media.poster : undefined}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/5 to-ink/20" />
        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
          <span>
            <span className="block text-[0.92rem] text-bone-2">{reel.category}</span>
            <span className="mt-0.5 block text-[1.2rem] font-[480] leading-tight tracking-[-0.015em] text-bone sm:text-[1.35rem]">{reel.title}</span>
          </span>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-bone text-ink transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-110">
            <Play className="ml-0.5 size-5 fill-current" aria-hidden="true" />
          </span>
        </span>
        {media.duration ? (
          <span className="absolute top-3 right-3 rounded-full bg-ink/60 px-2.5 py-1 text-[0.85rem] tabular-nums text-bone backdrop-blur">
            {formatDuration(media.duration)}
          </span>
        ) : null}
      </button>
    </div>
  )
}

function Player({ reel, onClose }) {
  const media = reel ? getReel(reel.video) : null
  const { lock, unlock } = useSmoothScroll()
  const closeRef = useRef(null)

  useEffect(() => {
    if (!reel) return
    const opener = document.activeElement
    lock()
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      unlock()
      window.removeEventListener('keydown', onKey)
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [reel, lock, unlock, onClose])

  return (
    <AnimatePresence>
      {reel && media && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={reel.title}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/95 p-3 backdrop-blur-md sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            className="relative flex max-h-full flex-col items-center gap-3"
            initial={{ y: 40, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex w-full items-center justify-between gap-4">
              <p className="text-bone">
                {reel.title} <span className="text-bone-2">· {reel.category}</span>
              </p>
              <button ref={closeRef} type="button" onClick={onClose} className="grid size-11 shrink-0 place-items-center rounded-full bg-bone/10 text-bone hover:bg-bone/20">
                <X className="size-6" aria-hidden="true" />
                <span className="sr-only">Close video</span>
              </button>
            </div>
            <video
              src={media.src}
              poster={media.poster}
              controls
              autoPlay
              playsInline
              className="max-h-[calc(100svh-7rem)] w-auto max-w-full bg-ink-3"
              style={{ aspectRatio: `${media.width} / ${media.height}` }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function Films() {
  const reels = useContent('reels')
  const { links } = useContent('business')
  const copy = useContent('sections').films
  const [playing, setPlaying] = useState(null)
  const trackRef = useRef(null)
  // Watched for the whole row, so covers further along it are ready before anyone swipes to them.
  const near = useNear(trackRef)

  const nudge = (dir) => {
    const track = trackRef.current
    if (track) track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <section id="films" aria-labelledby="films-title" className="section-y relative overflow-hidden bg-ink-2">
      <div className="container-x grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <SplitWords id="films-title" text={copy.heading} className="display-lg text-bone" />
          <Reveal as="p" className="lead mt-6 max-w-[44ch] text-bone-2">
            {copy.intro}
          </Reveal>
        </div>
        <div className="flex items-center gap-3">
          <a href={links.instagram} target="_blank" rel="noreferrer" className="link-underline mr-2 text-bone">
            {copy.instagramLink}
          </a>
          <button type="button" onClick={() => nudge(-1)} className="hidden size-12 place-items-center rounded-full border border-bone/20 text-bone hover:bg-bone hover:text-ink md:grid">
            <ArrowLeft className="size-5" aria-hidden="true" />
            <span className="sr-only">Previous films</span>
          </button>
          <button type="button" onClick={() => nudge(1)} className="hidden size-12 place-items-center rounded-full border border-bone/20 text-bone hover:bg-bone hover:text-ink md:grid">
            <ArrowRight className="size-5" aria-hidden="true" />
            <span className="sr-only">Next films</span>
          </button>
        </div>
      </div>

      <Reveal y={40}>
      <div
        ref={trackRef}
        className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-[clamp(1.15rem,4vw,4.5rem)] px-[clamp(1.15rem,4vw,4.5rem)] sm:gap-5 2xl:justify-center"
      >
        {reels.map((reel) => (
          <FilmCard key={reel.id} reel={reel} near={near} onOpen={setPlaying} />
        ))}
      </div>
      </Reveal>

      <Player reel={playing} onClose={() => setPlaying(null)} />
    </section>
  )
}
