import { Check } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { money, range } from '@/format'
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

export function StayCards({ own, suggestions, picked, onPick, onReviews }: Props) {
  const track = useRef<HTMLDivElement>(null)
  const settle = useRef<number>(undefined)
  const started = useRef(false)
  const cards: (Stay | Suggestion)[] = own ? [own, ...suggestions] : suggestions
  const at = Math.max(0, cards.findIndex((card) => sameStay(card, picked)))

  const offsetOf = (index: number) => {
    const card = track.current?.children[index] as HTMLElement | undefined
    return card ? card.offsetLeft - EDGE : 0
  }

  useEffect(() => {
    const calm = !started.current || matchMedia('(prefers-reduced-motion: reduce)').matches
    track.current?.scrollTo({ left: offsetOf(at), behavior: calm ? 'instant' : 'smooth' })
    started.current = true
  }, [at, cards.length])

  useEffect(() => () => clearTimeout(settle.current), [])

  // Wait for the swipe to stop, then pick whichever card it landed on.
  const onScroll = () => {
    clearTimeout(settle.current)
    settle.current = window.setTimeout(() => {
      const left = track.current?.scrollLeft ?? 0
      const nearest = cards
        .map((_, i) => Math.abs(offsetOf(i) - left))
        .reduce((best, gap, i, gaps) => (gap < gaps[best] ? i : best), 0)
      if (nearest !== at) onPick(cards[nearest])
    }, 140)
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
          const { total, nights } = quote(card)
          return (
            <article
              key={`${card.start}${card.end}${suggestion ? '' : 'own'}`}
              onClick={() => i !== at && onPick(card)}
              className={`relative flex w-[78%] shrink-0 snap-start flex-col rounded-2xl p-4 ring-inset transition-shadow ${i === at ? 'bg-primary/6 ring-2 ring-primary' : 'cursor-pointer ring-1 ring-border'}`}
            >
              <div className="flex items-start justify-between">
                <h3 className="font-heading text-lg font-medium">{range(card)}</h3>
                {i === at && (
                  <span className="grid size-6 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-4" aria-label="Picked" />
                  </span>
                )}
              </div>
              <p className="mt-0.5">
                <span className="font-heading text-3xl font-semibold tabular-nums">{money(total)}</span>
                <span className="text-sm"> for {nights} nights</span>
              </p>
              {suggestion ? (
                <>
                  <p className="mt-2 text-[15px] leading-snug">{suggestion.reason}</p>
                  <p className="mt-2 text-sm leading-snug text-muted-foreground">
                    {suggestion.summary}{' '}
                    <button
                      type="button"
                      tabIndex={i === at ? 0 : -1}
                      onClick={(e) => {
                        e.stopPropagation()
                        onReviews(suggestion)
                      }}
                      className="cursor-pointer whitespace-nowrap text-foreground underline underline-offset-4"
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
            onClick={() => onPick(card)}
            aria-label={`${range(card)}, ${money(quote(card).total)}`}
            aria-current={i === at || undefined}
            className="grid h-8 w-5 cursor-pointer place-items-center"
          >
            <span className={`h-2 rounded-full transition-all ${i === at ? 'w-4 bg-primary' : 'w-2 bg-foreground/20'}`} />
          </button>
        ))}
      </div>
    </section>
  )
}
