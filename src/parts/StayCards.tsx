import { useEffect, useRef, useState } from 'react'
import { money, range } from '@/format'
import { PICKED, PickedMark } from '@/parts/PickedMark'
import { quote, sameStay, type Stay } from '@/pricing'
import type { Suggestion } from '@/stays'

interface Props {
  own: Stay | null
  suggestions: Suggestion[]
  picked: Stay
  onPick: (stay: Stay) => void
  onReviews: (stay: Suggestion) => void
}

const EDGE = 20 // matches the page's side padding

/** Scrolling only looks. A tap picks. The picked stay may not have a card at all. */
export function StayCards({ own, suggestions, picked, onPick, onReviews }: Props) {
  const track = useRef<HTMLDivElement>(null)
  const started = useRef(false)
  const [inView, setInView] = useState(0)
  const cards: (Stay | Suggestion)[] = own ? [own, ...suggestions] : suggestions
  const pickedAt = cards.findIndex((card) => sameStay(card, picked))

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
  }, [pickedAt, cards.length])

  const onScroll = () => {
    const { scrollLeft, scrollWidth, clientWidth } = track.current!
    const atEnd = scrollLeft + clientWidth >= scrollWidth - 2
    const gaps = cards.map((_, i) => Math.abs(offsetOf(i) - scrollLeft))
    setInView(atEnd ? cards.length - 1 : gaps.indexOf(Math.min(...gaps)))
  }

  return (
    <section aria-label="Stays you can book">
      <div
        ref={track}
        onScroll={onScroll}
        className="no-scrollbar relative flex snap-x snap-mandatory scroll-pl-5 gap-3 overflow-x-auto pl-5 after:w-[calc(22%-2.75rem)] after:shrink-0 after:content-['']"
      >
        {cards.map((card, i) => {
          const suggestion = 'reason' in card ? card : null
          const isPicked = i === pickedAt
          const { total, nights } = quote(card)
          return (
            <article
              key={`${card.start}${card.end}${suggestion ? '' : 'own'}`}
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
                  <span className="font-heading text-lg font-medium">{range(card)}</span>
                  {isPicked && <PickedMark />}
                </span>
                <span className="mt-0.5 block">
                  <span className="font-heading text-3xl font-semibold tabular-nums">{money(total)}</span>
                  <span className="text-sm"> for {nights} nights</span>
                </span>
              </button>
              {suggestion ? (
                <>
                  <p className="mt-2 text-[15px] leading-snug">{suggestion.reason}</p>
                  <p className="mt-2 text-sm leading-snug text-muted-foreground">
                    {suggestion.summary}{' '}
                    <button
                      type="button"
                      onClick={() => onReviews(suggestion)}
                      className="relative z-10 cursor-pointer whitespace-nowrap text-foreground underline underline-offset-4"
                    >
                      See reviews
                    </button>
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-2 text-[15px] leading-snug">
                    <strong className="font-semibold">Your dates</strong>, saved here while you look around.
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">Still open, checked just now.</p>
                </>
              )}
            </article>
          )
        })}
      </div>
      <div className="mt-1 flex justify-center">
        {cards.map((card, i) => (
          <button
            key={`${card.start}${card.end}${i}`}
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
