import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react'
import { Maximize2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useContent } from '../../context/ContentProvider'
import Lightbox from '../ui/Lightbox'
import Picture from '../ui/Picture'
import Reveal from '../ui/Reveal'
import SplitWords from '../ui/SplitWords'

// Photos per "Show more" step: whole rows, at least 8 (4 rows of 2 on phones, 3 rows on wider screens).
const pageSize = (cols) => Math.max(8, cols * 3)

function useColumns() {
  const get = () => (window.innerWidth >= 1280 ? 4 : window.innerWidth >= 768 ? 3 : 2)
  const [cols, setCols] = useState(() => (typeof window === 'undefined' ? 3 : get()))
  useEffect(() => {
    const on = () => setCols(get())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return cols
}

export default function Portfolio() {
  const { categories, items } = useContent('portfolio')
  const copy = useContent('sections').work
  const reduce = useReducedMotion()
  const cols = useColumns()
  const [filter, setFilter] = useState('all')
  const [pages, setPages] = useState(1)
  const [viewing, setViewing] = useState(null)

  const tabs = useMemo(() => [{ id: 'all', label: 'All' }, ...categories], [categories])
  const labelOf = (id) => categories.find((c) => c.id === id)?.label ?? id
  const filtered = useMemo(() => (filter === 'all' ? items : items.filter((i) => i.category === filter)), [items, filter])
  const page = pageSize(cols)
  const visible = pages * page
  const shown = filtered.slice(0, visible)

  // Masonry by distributing items across columns in order (keeps reading order left to right).
  const columns = useMemo(() => {
    const out = Array.from({ length: cols }, () => [])
    shown.forEach((item, i) => out[i % cols].push({ item, index: i }))
    return out
  }, [shown, cols])

  const choose = (id) => {
    setFilter(id)
    setPages(1)
  }

  return (
    <section id="work" aria-labelledby="work-title" className="section-y bg-ink">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,26rem)] lg:items-end">
          <SplitWords id="work-title" text={copy.heading} className="display-lg text-bone" />
          <Reveal as="p" className="lead text-bone-2">
            {copy.intro}
          </Reveal>
        </div>

        {/* Filters: scroll sideways on phones */}
        <LayoutGroup id="work-filter">
          <div
            role="tablist"
            aria-label="Filter photos by category"
            className="no-scrollbar -mx-[clamp(1.15rem,4vw,4.5rem)] mt-10 flex gap-1 overflow-x-auto px-[clamp(1.15rem,4vw,4.5rem)] sm:mt-14"
          >
            {tabs.map((tab) => {
              const active = filter === tab.id
              const count = tab.id === 'all' ? items.length : items.filter((i) => i.category === tab.id).length
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls="work-grid"
                  onClick={() => choose(tab.id)}
                  className={`relative shrink-0 rounded-full px-4 py-2.5 text-[1rem] transition-colors duration-300 ${
                    active ? 'text-ink' : 'text-bone-2 hover:text-bone'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="work-filter-pill"
                      className="absolute inset-0 -z-0 rounded-full bg-bone"
                      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    />
                  )}
                  <span className="relative z-10">
                    {tab.label} <span className={`tabular-nums ${active ? 'text-ink/55' : 'text-bone-2/55'}`}>{count}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </LayoutGroup>

        <div id="work-grid" role="tabpanel" className="mt-8 grid gap-2.5 sm:gap-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {columns.map((column, c) => (
            <div key={c} className="flex flex-col gap-2.5 sm:gap-4">
              <AnimatePresence mode="popLayout">
                {column.map(({ item, index }) => (
                  <motion.button
                    layout={!reduce}
                    key={item.id}
                    type="button"
                    onClick={() => setViewing(index)}
                    className="group relative block w-full overflow-hidden text-left"
                    initial={reduce ? false : { opacity: 0, y: 40, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: reduce ? 0 : (index % page) * 0.03 }}
                  >
                    <Picture
                      image={item.image}
                      alt={item.alt}
                      sizes={`(min-width: 1280px) 24vw, (min-width: 768px) 32vw, 50vw`}
                      imgClassName="transition-transform duration-[1.1s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]"
                    />
                    <span className="pointer-events-none absolute inset-0 flex items-end justify-between gap-3 bg-gradient-to-t from-ink/70 via-transparent p-3 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 sm:p-4">
                      <span className="text-[0.95rem] text-bone">{labelOf(item.category)}</span>
                      <Maximize2 className="size-4 text-bone" aria-hidden="true" />
                    </span>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
          ))}
        </div>

        {visible < filtered.length && (
          <div className="mt-12 flex justify-center">
            <button type="button" onClick={() => setPages((n) => n + 1)} className="btn btn-ghost text-bone">
              {copy.showMore}
              <span className="text-bone-2 tabular-nums">({filtered.length - visible})</span>
            </button>
          </div>
        )}
      </div>

      <Lightbox items={filtered} index={viewing} onIndex={setViewing} onClose={() => setViewing(null)} labelOf={labelOf} />
    </section>
  )
}
