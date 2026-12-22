import { day, money, range } from '@/format'
import { PriceBar } from '@/parts/PriceBar'
import { Receipt } from '@/parts/Receipt'
import { Status } from '@/parts/Status'
import { GUESTS, quote } from '@/pricing'
import type { Trip } from '@/trip'

export function Friend({ trip }: { trip: Trip }) {
  const { stay, go } = trip
  const q = quote(stay)
  return (
    <>
      <main className="min-h-0 flex-1 overflow-y-auto pb-8">
        <img src="/photos/living.jpg" alt="Living room with tall triangle windows facing the pines" className="aspect-[16/10] w-full object-cover" />
        <div className="px-5 pt-5">
          <h1 className="font-heading text-[1.75rem] leading-tight font-semibold">Dana wants to book this for the four of you</h1>
          <p className="mt-2 text-[15px] text-muted-foreground">A-frame in the pines · {range(stay)}</p>

          <p className="mt-6">
            <span className="font-heading text-5xl font-semibold tracking-tight tabular-nums">{money(q.perPerson)}</span>
            <span className="text-[15px]"> each</span>
          </p>
          <p className="mt-1 text-[15px] text-muted-foreground">That’s {money(q.total)} split {GUESTS} ways, with every fee in.</p>
          <div className="mt-4">
            <Status>Still open, checked just now</Status>
          </div>

          <h2 className="font-heading mt-8 mb-3 text-lg font-medium">What’s in the price</h2>
          <Receipt stay={stay} />
          <p className="mt-5 text-[15px]">Free to cancel until {day(q.freeCancelUntil)}.</p>
        </div>
      </main>
      <PriceBar
        title={money(q.total)}
        unit={`for ${q.nights} nights`}
        detail={`${range(stay)}, ${GUESTS} guests`}
        action="See home"
        onAction={() => go('home')}
        note="You don’t pay here. Dana books for the group."
      />
    </>
  )
}
