import { useReducedMotion } from 'motion/react'
import { ArrowUpRight, Star } from 'lucide-react'
import { useContent } from '../../context/ContentProvider'
import Counter from '../ui/Counter'
import Reveal from '../ui/Reveal'
import SplitWords from '../ui/SplitWords'

function Stars({ count = 5, className = 'size-4' }) {
  return (
    <span className="flex text-zari" role="img" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`${className} ${i < count ? 'fill-current' : 'opacity-30'}`} strokeWidth={0} aria-hidden="true" />
      ))}
    </span>
  )
}

function ReviewCard({ review, hidden }) {
  return (
    <figure
      aria-hidden={hidden || undefined}
      className="flex w-[min(82vw,26rem)] shrink-0 flex-col justify-between gap-6 bg-paper-2/60 p-6 sm:p-7"
    >
      <blockquote className="text-[1.08rem] leading-[1.5] text-ink">“{review.text}”</blockquote>
      <figcaption className="flex items-center justify-between gap-4">
        <span className="font-[560] text-ink">{review.name}</span>
        <Stars count={review.rating} />
      </figcaption>
    </figure>
  )
}

/** Two rows sliding in opposite directions. Pauses on hover and focus; static rows with reduced motion. */
export default function Reviews() {
  const { summary, items } = useContent('testimonials')
  const { links } = useContent('business')
  const copy = useContent('sections').reviews
  const reduce = useReducedMotion()
  const half = Math.ceil(items.length / 2)
  const rows = [items.slice(0, half), items.slice(half)].filter((r) => r.length)

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="section-y overflow-hidden bg-paper text-ink">
      <div className="container-x grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
        <SplitWords id="reviews-title" text={copy.heading} className="display-lg" />
        <Reveal className="flex items-end gap-5">
          <span className="text-[clamp(4.5rem,9vw,8rem)] font-[430] leading-[0.8] tracking-[-0.05em]">
            <Counter value={summary.rating} decimals={1} />
          </span>
          <span className="flex flex-col gap-2 pb-1">
            <Stars className="size-5" />
            <a href={links.googleReviews} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-umber hover:text-ink">
              {summary.count} reviews on {summary.source}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </span>
        </Reveal>
      </div>

      <div className="mt-14 flex flex-col gap-4 sm:mt-20 sm:gap-5">
        {rows.map((row, r) =>
          reduce ? (
            <div key={r} className="no-scrollbar flex gap-4 overflow-x-auto px-[clamp(1.15rem,4vw,4.5rem)] sm:gap-5">
              {row.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          ) : (
            <div key={r} className="marquee overflow-hidden">
              <div
                className="marquee-track flex w-max gap-4 sm:gap-5"
                data-reverse={r % 2 ? '' : undefined}
                style={{ '--marquee-duration': `${row.length * 9}s` }}
              >
                {[...row, ...row].map((review, i) => (
                  <ReviewCard key={`${review.id}-${i}`} review={review} hidden={i >= row.length} />
                ))}
              </div>
            </div>
          ),
        )}
      </div>

      <div className="container-x mt-10">
        <a href={links.googleReviews} target="_blank" rel="noreferrer" className="link-underline inline-flex items-center gap-1 text-ink">
          {copy.link}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
