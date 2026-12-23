import { ArrowLeft, Share } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { day, money, range } from '@/format'
import { DueDates, Receipt } from '@/parts/Receipt'
import { Sheet } from '@/parts/Sheet'
import { GUESTS, quote } from '@/pricing'
import { linkTo, type Trip } from '@/trip'

export function Quote({ trip }: { trip: Trip }) {
  const { stay, go } = trip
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
          <h1 className="font-heading text-xl font-medium">{range(stay)}, {GUESTS} guests</h1>
          <button type="button" onClick={() => go('dates')} className="-m-2 cursor-pointer p-2 text-[15px] font-medium underline underline-offset-4">
            Edit<span className="sr-only"> dates</span>
          </button>
        </div>
        <p className="font-heading mt-1 text-7xl font-semibold tracking-tight tabular-nums">{money(q.total)}</p>
        <p className="mt-2 text-[15px] text-muted-foreground">Everything included. Best price when you book direct.</p>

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

function ShareSheet({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  const { stay } = trip
  const [result, setResult] = useState<'copied' | 'failed' | null>(null)
  const q = quote(stay)
  const link = `${location.origin}${location.pathname}${linkTo('friend', stay)}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setResult('copied')
    } catch {
      setResult('failed')
    }
  }

  return (
    <Sheet
      title="Send to your group"
      onClose={onClose}
      footer={
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" className="h-12 text-base" onClick={onClose}>{result === 'copied' ? 'Done' : 'Cancel'}</Button>
          <Button className="h-12 text-base" onClick={copy}>{result === 'copied' ? 'Link copied' : 'Copy link'}</Button>
        </div>
      }
    >
      <p className="text-[15px] leading-relaxed">
        They’ll see the home, your dates, the full total and their share. They don’t need an account.
      </p>
      <div className="mt-4 flex gap-4 rounded-2xl bg-muted p-3">
        <img src="/photos/living.jpg" alt="" className="size-20 rounded-xl object-cover" />
        <div className="self-center">
          <p className="font-heading text-lg font-medium">A-frame in the pines</p>
          <p className="text-[15px]">{range(stay)}</p>
          <p className="text-[15px]">{money(q.total)}, or {money(q.perPerson)} each</p>
        </div>
      </div>
      <p role="status" className="mt-3 text-sm text-muted-foreground">
        {result === 'copied' && 'Paste it in your group chat.'}
        {result === 'failed' && <>Your browser blocked the copy. Here’s the link: <span className="break-all select-all">{link}</span></>}
      </p>
    </Sheet>
  )
}
