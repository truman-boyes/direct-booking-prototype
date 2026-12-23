import { useEffect, useRef, useState } from 'react'
import { money, range } from '@/format'
import { PICKED, PickedMark } from '@/parts/PickedMark'
import { quote, sameStay, type Stay } from '@/pricing'
import type { Suggestion } from '@/stays'

interface Props {
  suggestions: Suggestion[]
  picked: Stay
  onPick: (stay: Stay) => void
  onReviews: (stay: Suggestion) => void
}

const EDGE = 20 // matches the page's side padding

/** Scrolling only looks. A tap picks. The picked stay may not have a card at all. */
export function StayCards({ suggestions, picked, onPick, onReviews }: Props) {
  const track = useRef<HTMLDivElement>(null)
  const started = useRef(false)
  const [inView, setInView] = useState(0)
  const pickedAt = suggestions.findIndex((card) => sameStay(card, picked))

  const offsetOf = (index: number) => {
    const card = track.current?.children[index] as HTMLElement | undefined
    return card ? card.offsetLeft - EDGE : 0
  }

  const scrollTo = (index: number, behavior: ScrollBehavior = 'smooth') => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    track.current?.scrollTo({ left: offsetOf(index), behavior: calm ? 'instant' : behavior })
  }

  // Bring a newly picked card into view.
  useEffect(() => {
    if (pickedAt >= 0) scrollTo(pickedAt, started.current ? 'smooth' : 'instant')
    started.current = true
  }, [pickedAt, suggestions.length])

  const onScroll = () => {
    const { scrollLeft, scrollWidth, clientWidth } = track.current!
    const atEnd = scrollLeft + clientWidth >= scrollWidth - 2
    const gaps = suggestions.map((_, i) => Math.abs(offsetOf(i) - scrollLeft))
    setInView(atEnd ? suggestions.length - 1 : gaps.indexOf(Math.min(...gaps)))
  }

  return (
    <section aria-labelledby="open-stays">
      <h2 id="open-stays" className="font-heading mb-2 px-5 text-xl">Open stays</h2>
      <div
        ref={track}
        onScroll={onScroll}
        className="no-scrollbar relative flex snap-x snap-mandatory scroll-pl-5 gap-3 overflow-x-auto pl-5 after:w-[calc(22%-2.75rem)] after:shrink-0 after:content-['']"
      >
        {suggestions.map((card, i) => {
          const isPicked = i === pickedAt
          const { total, nights } = quote(card)
          return (
            <article
              key={card.start}
              className={`relative flex w-[78%] shrink-0 snap-start flex-col rounded-2xl p-4 ${isPicked ? PICKED : 'ring-1 ring-border ring-inset'}`}
            >
              {/* The button's hit area covers the whole card. */}
              <button
                type="button"
                aria-pressed={isPicked}
                onClick={() => (isPicked ? scrollTo(i) : onPick(card))}
                className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-3 focus-visible:after:ring-primary/40"
              >
                <span className="flex min-h-7 items-center justify-between">
                  <span className="font-heading text-xl">{range(card)}</span>
                  {isPicked && <PickedMark />}
                </span>
                <span className="mt-0.5 block">
                  <span className="font-heading text-[2.5rem] leading-none tabular-nums">{money(total)}</span>
                  <span className="text-sm"> for {nights} nights</span>
                </span>
              </button>
              <p className="mt-2 text-sm leading-snug text-muted-foreground">
                {card.summary}{' '}
                <button
                  type="button"
                  onClick={() => onReviews(card)}
                  className="relative z-10 cursor-pointer whitespace-nowrap text-foreground underline underline-offset-4"
                >
                  See reviews
                </button>
              </p>
            </article>
          )
        })}
      </div>
      <div className="mt-1 flex justify-center">
        {suggestions.map((card, i) => (
          <button
            key={card.start}
            type="button"
            onClick={() => scrollTo(i)}
            aria-label={`Show ${range(card)}`}
            aria-current={i === inView || undefined}
            className="grid h-8 w-5 cursor-pointer place-items-center"
          >
            <span className={`h-2 rounded-full transition-all ${i === inView ? 'w-4 bg-foreground' : 'w-2 bg-foreground/20'}`} />
          </button>
        ))}
      </div>
    </section>
  )
}
