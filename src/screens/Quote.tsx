import { ArrowLeft, Share } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { day, guestCount, money, range } from '@/format'
import { BestPriceInfo } from '@/parts/BestPriceInfo'
import { DueDates, Receipt } from '@/parts/Receipt'
import { ShareSheet } from '@/parts/ShareSheet'
import { quote } from '@/pricing'
import type { Trip } from '@/trip'

export function Quote({ trip }: { trip: Trip }) {
  const { stay, guests, go } = trip
  const [sharing, setSharing] = useState(false)
  const q = quote(stay)

  return (
    <>
      <main className="min-h-0 flex-1 overflow-y-auto px-5 pt-3 pb-8">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => go('home')} className="-ml-2 flex h-11 cursor-pointer items-center gap-1.5 px-2 text-[15px]">
            <ArrowLeft className="size-4" /> Back
          </button>
          <button type="button" onClick={() => setSharing(true)} className="-mr-2 flex h-11 cursor-pointer items-center gap-1.5 px-2 text-[15px] font-medium underline underline-offset-4">
            <Share className="size-4" /> Send to group
          </button>
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-3">
          <h1 className="font-heading text-xl font-medium">{range(stay)}, {guestCount(guests)}</h1>
          <button type="button" onClick={() => go('dates')} className="-m-2 cursor-pointer p-2 text-[15px] font-medium underline underline-offset-4">
            Edit<span className="sr-only"> dates and guests</span>
          </button>
        </div>
        <p className="font-heading mt-1 text-7xl font-semibold tracking-tight tabular-nums">{money(q.total)}</p>
        <p className="mt-2 text-[15px] text-muted-foreground">
          Every fee is included. You always get the best price when you book direct.
          <BestPriceInfo />
        </p>

        <h2 className="font-heading mt-8 mb-3 text-lg font-medium">What’s in the price</h2>
        <Receipt stay={stay} />

        <h2 className="font-heading mt-8 mb-3 text-lg font-medium">When you pay</h2>
        <DueDates stay={stay} />
        <p className="mt-4 text-[15px]">
          <strong className="font-semibold">Free to cancel until {day(q.freeCancelUntil)}.</strong> You get everything back.
        </p>

        <Button className="mt-6 h-12 w-full text-base" onClick={() => go('checkout')}>Continue</Button>
        <p className="mt-2 text-center text-sm text-muted-foreground">You won’t be charged yet.</p>
      </main>
      {sharing && <ShareSheet trip={trip} onClose={() => setSharing(false)} />}
    </>
  )
}
