import { BedDouble, Flame, Mountain, Utensils } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { money, range } from '@/format'
import { NOT_CHARGED, PriceBar } from '@/parts/PriceBar'
import { Sheet } from '@/parts/Sheet'
import { StayCards } from '@/parts/StayCards'
import { StayRow } from '@/parts/StayRow'
import { quote, sameStay } from '@/pricing'
import { cardStays, type Suggestion } from '@/stays'
import type { Trip } from '@/trip'

const PHOTOS = [
  ['living', 'Living room with tall triangle windows facing the pines'],
  ['firepit', 'Fire pit with two chairs between the trees'],
  ['kitchen', 'Kitchen with a long counter and a wood stove'],
  ['window-bed', 'Bed set into a big window, with snow outside'],
  ['stove', 'Corner stove and a chair under string lights'],
  ['fireplace', 'Stone fireplace and leather couches'],
]

export function Listing({ trip }: { trip: Trip }) {
  const { stay, own, suggested, go } = trip
  const [photo, setPhoto] = useState(1)
  const [showAll, setShowAll] = useState(false)
  const [reviews, setReviews] = useState<Suggestion | null>(null)
  const { total, nights } = quote(stay)
  const onOwn = sameStay(own, stay)

  return (
    <>
      <main className="min-h-0 flex-1 overflow-y-auto pb-8">
        <div className="relative">
          <div
            className="no-scrollbar flex aspect-[5/3] snap-x snap-mandatory overflow-x-auto"
            onScroll={(e) => setPhoto(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth) + 1)}
            tabIndex={0}
            role="group"
            aria-label="Photos of the home"
          >
            {PHOTOS.map(([name, alt]) => (
              <img key={name} src={`/photos/${name}.jpg`} alt={alt} className="size-full shrink-0 snap-start object-cover" />
            ))}
          </div>
          <p className="absolute right-3 bottom-3 rounded-full bg-black/65 px-2.5 py-1 text-xs text-white tabular-nums">
            {photo} of {PHOTOS.length}
          </p>
        </div>

        <div className="px-5 pt-4 pb-3">
          <h1 className="font-heading text-[1.75rem] leading-tight font-semibold">A-frame in the pines</h1>
          <p className="mt-1 text-[15px] text-muted-foreground">Sleeps 4 · 2 bedrooms · 4.9 (87 reviews)</p>
        </div>

        <StayCards
          own={own}
          suggestions={cardStays(suggested, trip.extras)}
          picked={stay}
          onPick={(next) => go('home', next, { replace: true })}
          onReviews={setReviews}
        />

        <div className="grid gap-2 px-5">
          <button type="button" onClick={() => setShowAll(true)} className="mx-auto cursor-pointer px-3 py-2 text-[15px] font-medium underline underline-offset-4">
            View all suggested stays
          </button>
          {own && !onOwn ? (
            <Button variant="outline" className="h-12 text-base" onClick={() => go('home', own, { replace: true })}>
              Back to your dates, {range(own)}
            </Button>
          ) : (
            <Button variant="outline" className="h-12 text-base" onClick={() => go('dates')}>
              {own ? 'Change your dates' : 'Choose your own dates'}
            </Button>
          )}
        </div>

        <div className="grid gap-5 px-5 pt-9">
          <h2 className="font-heading text-xl font-semibold">About this home</h2>
          <p className="text-[15px] leading-relaxed">
            Tall windows, tall trees and a wood stove that heats the whole place. It fits four people who like each
            other. The trail starts past the fire pit.
          </p>
          <ul className="grid gap-3 text-[15px]">
            {[
              [BedDouble, 'Two bedrooms, plus a bed in the window'],
              [Utensils, 'Full kitchen with seats for four'],
              [Flame, 'Wood stove, fireplace and fire pit'],
              [Mountain, 'Trail from the back door'],
            ].map(([Icon, text]) => (
              <li key={text as string} className="flex items-center gap-3">
                <Icon className="size-5 text-primary" aria-hidden />
                {text as string}
              </li>
            ))}
          </ul>
        </div>
      </main>

      <PriceBar
        title={money(total)}
        unit={`for ${nights} nights`}
        detail={range(stay)}
        onEdit={() => go('dates')}
        action="Reserve"
        onAction={() => go('quote')}
        note={NOT_CHARGED}
      />

      {showAll && (
        <Sheet
          title="Suggested stays"
          onClose={() => setShowAll(false)}
          footer={
            <Button variant="outline" className="h-12 w-full text-base" onClick={() => go('dates')}>
              Choose your own dates
            </Button>
          }
        >
          <p className="mb-2 text-sm text-muted-foreground">3 nights, 4 guests. All fees included.</p>
          {suggested.map((s) => (
            <StayRow
              key={s.start}
              stay={s}
              picked={sameStay(s, stay)}
              onPick={() => {
                trip.addCard({ start: s.start, end: s.end })
                go('home', s, { replace: true })
                setShowAll(false)
              }}
            />
          ))}
        </Sheet>
      )}

      {reviews && (
        <Sheet title="What guests said" onClose={() => setReviews(null)}>
          <p className="mb-4 text-sm text-muted-foreground">The summary on the card comes from reviews like these.</p>
          <ul className="grid gap-5">
            {reviews.reviews.map((r) => (
              <li key={r.who}>
                <p className="font-medium">{r.who}</p>
                <p className="mt-1 text-[15px] leading-relaxed">{r.text}</p>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </>
  )
}
