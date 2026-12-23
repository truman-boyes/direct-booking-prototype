import { BedDouble, Flame, Heart, Mountain, Share, Utensils } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { day, guestCount, money, range } from '@/format'
import { AreaMap } from '@/parts/AreaMap'
import { NOT_CHARGED, PriceBar } from '@/parts/PriceBar'
import { ShareSheet } from '@/parts/ShareSheet'
import { Sheet } from '@/parts/Sheet'
import { StayCards } from '@/parts/StayCards'
import { StayRow } from '@/parts/StayRow'
import { MAX_GUESTS, quote, sameStay } from '@/pricing'
import { ALL_REVIEWS, cardStays, type Suggestion } from '@/stays'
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
  const { stay, guests, suggested, saved, setSaved, go } = trip
  const [photo, setPhoto] = useState(1)
  const [showAll, setShowAll] = useState(false)
  const [reviews, setReviews] = useState<Suggestion | 'all' | null>(null)
  const [sharing, setSharing] = useState(false)
  const [savedNote, setSavedNote] = useState('')
  const { total, nights, dueToday, dueLater, freeCancelUntil } = quote(stay)

  useEffect(() => {
    if (!savedNote) return
    const timer = setTimeout(() => setSavedNote(''), 6000)
    return () => clearTimeout(timer)
  }, [savedNote])

  const toggleSaved = () => {
    setSaved(!saved)
    setSavedNote(
      saved ? 'Removed from your saved homes.' : `Saved with ${range(stay)}, ${guestCount(guests)} and the ${money(total)} total. Saving doesn’t hold the dates.`,
    )
  }

  return (
    <>
      <main className="min-h-0 flex-1 overflow-y-auto pb-8">
        <div className="relative">
          <div
            className="no-scrollbar flex aspect-[16/9] snap-x snap-mandatory overflow-x-auto"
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
          <div className="absolute top-3 right-3 flex gap-2">
            <PhotoButton label="Share" onClick={() => setSharing(true)}>
              <Share className="size-5" />
            </PhotoButton>
            <PhotoButton label="Save" aria-pressed={saved} onClick={toggleSaved}>
              <Heart className={`size-5 ${saved ? 'fill-primary text-primary' : ''}`} />
            </PhotoButton>
          </div>
        </div>

        <div className="px-5 pt-4 pb-3">
          <h1 className="font-heading text-[1.75rem] leading-tight font-semibold">A-frame in the pines</h1>
          <p className="mt-1 text-[15px] text-muted-foreground">
            Juniper Creek, Colorado
            <br />
            Sleeps {MAX_GUESTS} · 2 bedrooms ·{' '}
            <button type="button" onClick={() => setReviews('all')} className="-m-2 cursor-pointer p-2 font-medium text-foreground underline underline-offset-4">
              4.9 (87 reviews)
            </button>
          </p>
        </div>

        <StayCards
          suggestions={cardStays(suggested)}
          picked={stay}
          onPick={(next) => go('home', next, { replace: true })}
          onReviews={setReviews}
        />

        <div className="grid gap-2 px-5">
          <button type="button" onClick={() => setShowAll(true)} className="mx-auto cursor-pointer px-3 py-2 text-[15px] font-medium underline underline-offset-4">
            View all suggested stays
          </button>
          <Button variant="outline" className="h-12 text-base" onClick={() => go('dates')}>
            Choose your own dates
          </Button>
        </div>

        <div className="px-5 pt-9">
          <h2 className="font-heading text-xl font-semibold">Free to cancel until {day(freeCancelUntil)}</h2>
          <p className="mt-2 text-[15px] leading-relaxed">
            Cancel by then and you get everything back. You pay {money(dueToday)} when you book {range(stay)}, and the
            other {money(dueLater)} on {day(freeCancelUntil)}.
          </p>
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

        <div className="px-5 pt-9">
          <h2 className="font-heading text-xl font-semibold">Where it is</h2>
          <p className="mt-2 mb-4 text-[15px] leading-relaxed">
            In the trees west of Juniper Creek, Colorado. It’s 10 minutes to groceries in town and 15 to Bell Lake.
          </p>
          <AreaMap />
          <p className="mt-2 text-sm text-muted-foreground">You get the exact address after you book.</p>
        </div>
      </main>

      <div role="status" className="relative z-10">
        {savedNote && (
          <p className="absolute inset-x-3 bottom-3 rounded-2xl bg-foreground px-4 py-3 text-[15px] text-background motion-safe:animate-in motion-safe:fade-in">
            {savedNote}
          </p>
        )}
      </div>

      <PriceBar
        title={money(total)}
        unit={`for ${nights} nights`}
        detail={`${range(stay)} · ${guestCount(guests)}`}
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
          <p className="mb-2 text-sm text-muted-foreground">3 nights, {guestCount(guests)}. All fees included.</p>
          {suggested.map((s) => (
            <StayRow
              key={s.start}
              stay={s}
              picked={sameStay(s, stay)}
              onPick={() => {
                go('home', s, { replace: true })
                setShowAll(false)
              }}
            />
          ))}
        </Sheet>
      )}

      {sharing && <ShareSheet trip={trip} onClose={() => setSharing(false)} />}

      {reviews && (
        <Sheet title={reviews === 'all' ? '4.9 from 87 reviews' : 'What guests said'} onClose={() => setReviews(null)}>
          <p className="mb-4 text-sm text-muted-foreground">
            {reviews === 'all' ? `Here are ${ALL_REVIEWS.length} of them.` : 'The summary on the card comes from reviews like these.'}
          </p>
          <ul className="grid gap-5">
            {(reviews === 'all' ? ALL_REVIEWS : reviews.reviews).map((r) => (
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

function PhotoButton({ label, ...props }: { label: string } & React.ComponentProps<'button'>) {
  return (
    <button
      type="button"
      aria-label={label}
      className="grid size-11 cursor-pointer place-items-center rounded-full bg-background shadow-md outline-none focus-visible:ring-3 focus-visible:ring-primary"
      {...props}
    />
  )
}
