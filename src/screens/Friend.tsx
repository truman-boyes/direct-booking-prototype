import { day, guestCount, money, range } from '@/format'
import { PriceBar } from '@/parts/PriceBar'
import { Receipt } from '@/parts/Receipt'
import { quote, share } from '@/pricing'
import type { Trip } from '@/trip'

const GROUP: Record<number, string> = { 2: ' for the two of you', 3: ' for the three of you', 4: ' for the four of you' }

export function Friend({ trip }: { trip: Trip }) {
  const { stay, guests, go } = trip
  const q = quote(stay)
  const each = share(q.total, guests)
  return (
    <>
      <main className="min-h-0 flex-1 overflow-y-auto pb-8">
        <img src="/photos/living.jpg" alt="Living room with tall triangle windows facing the pines" className="aspect-[16/10] w-full object-cover" />
        <div className="px-5 pt-5">
          <h1 className="font-heading text-[1.75rem] leading-tight font-semibold">Dana wants to book this{GROUP[guests]}</h1>
          <p className="mt-2 text-[15px] text-muted-foreground">A-frame in the pines · {range(stay)}</p>

          <p className="mt-6">
            {!each.exact && <span className="text-[15px]">About </span>}
            <span className="font-heading text-5xl font-semibold tracking-tight tabular-nums">{money(each.amount)}</span>
            {guests > 1 && <span className="text-[15px]"> each</span>}
          </p>
          <p className="mt-1 text-[15px] text-muted-foreground">
            {guests > 1 ? `That’s ${money(q.total)} split ${guests} ways, with every fee in.` : 'Every fee is in.'}
          </p>

          <h2 className="font-heading mt-8 mb-3 text-lg font-medium">What’s in the price</h2>
          <Receipt stay={stay} />
          <p className="mt-5 text-[15px]">Free to cancel until {day(q.freeCancelUntil)}.</p>
        </div>
      </main>
      <PriceBar
        title={money(q.total)}
        unit={`for ${q.nights} nights`}
        detail={`${range(stay)} · ${guestCount(guests)}`}
        action="See home"
        onAction={() => go('home')}
        note="You don’t pay here. Dana books for the group."
      />
    </>
  )
}
