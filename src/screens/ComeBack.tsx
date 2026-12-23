import { Button } from '@/components/ui/button'
import { day, guestCount, money, range } from '@/format'
import { NOT_CHARGED, PriceBar } from '@/parts/PriceBar'
import { DueDates } from '@/parts/Receipt'
import { Status } from '@/parts/Status'
import { StayRow } from '@/parts/StayRow'
import { isOpen, quote } from '@/pricing'
import { mostBooked } from '@/stays'
import type { Trip } from '@/trip'

export function ComeBack({ trip }: { trip: Trip }) {
  return isOpen(trip.stay, trip.taken) ? <StillOpen trip={trip} /> : <Taken trip={trip} />
}

function StillOpen({ trip }: { trip: Trip }) {
  const { stay, guests, go } = trip
  const q = quote(stay)
  return (
    <>
      <main className="min-h-0 flex-1 overflow-y-auto pb-8">
        <img src="/photos/firepit.jpg" alt="Fire pit with two chairs between the trees" className="aspect-[16/10] w-full object-cover object-bottom" />
        <div className="px-5 pt-5">
          <h1 className="font-heading text-[1.75rem] leading-tight font-semibold">Welcome back, Dana</h1>
          <div className="mt-3">
            <Status>Same price as when you left</Status>
          </div>
          <p className="font-heading mt-6 text-5xl font-semibold tracking-tight tabular-nums">{money(q.total)}</p>
          <p className="mt-1 mb-6 text-[15px] text-muted-foreground">
            A-frame in the pines · {range(stay)}, {guestCount(guests)}
          </p>
          <DueDates stay={stay} />
          <p className="mt-4 text-[15px]">Free to cancel until {day(q.freeCancelUntil)}.</p>
          <Button variant="outline" className="mt-6 h-12 w-full text-base" onClick={() => go('quote')}>
            See the full quote
          </Button>
          <button type="button" onClick={() => go('home')} className="mx-auto mt-2 block cursor-pointer px-3 py-2 text-[15px] font-medium underline underline-offset-4">
            See the home
          </button>
        </div>
      </main>
      <PriceBar
        title={money(q.total)}
        unit={`for ${q.nights} nights`}
        detail={`${range(stay)} · ${guestCount(guests)}`}
        onEdit={() => go('dates')}
        action="Continue"
        onAction={() => go('checkout')}
        note={NOT_CHARGED}
      />
    </>
  )
}

function Taken({ trip }: { trip: Trip }) {
  const { stay, suggested, go } = trip
  return (
    <>
      <main className="min-h-0 flex-1 overflow-y-auto px-5 pt-8 pb-8">
        <h1 className="font-heading text-[1.75rem] leading-tight font-semibold">Someone booked {range(stay)}</h1>
        <p className="mt-2 text-[15px] leading-relaxed">
          You weren’t charged. The same home is still open for these stays, with every fee included.
        </p>
        <div className="mt-5">
          {suggested.map((s) => (
            <StayRow key={s.start} stay={s} onPick={() => go('quote', s)} />
          ))}
        </div>
      </main>
      <PriceBar
        title="Pick new dates"
        detail={`${range(stay)} is gone`}
        action="See dates"
        onAction={() => go('dates', mostBooked(suggested))}
        note="You weren’t charged."
      />
    </>
  )
}
