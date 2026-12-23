import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { guestCount, money, range } from '@/format'
import { Sheet } from '@/parts/Sheet'
import { quote, share } from '@/pricing'
import { linkTo, type Trip } from '@/trip'

export function ShareSheet({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  const { stay, guests } = trip
  const [result, setResult] = useState<'copied' | 'failed' | null>(null)
  const { total } = quote(stay)
  const each = share(total, guests)
  const link = `${location.origin}${location.pathname}${linkTo('friend', stay, guests)}`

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
        <div className="grid shrink-0 grid-cols-2 gap-3 border-t px-5 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
          <Button variant="outline" className="h-12 text-base" onClick={onClose}>{result === 'copied' ? 'Done' : 'Cancel'}</Button>
          <Button className="h-12 text-base" onClick={copy}>{result === 'copied' ? 'Link copied' : 'Copy link'}</Button>
        </div>
      }
    >
      <p className="text-[15px] leading-relaxed">
        They’ll see the home, your dates{guests > 1 ? ', the full total and their share' : ' and the full total'}. They don’t need an
        account.
      </p>
      <div className="mt-4 flex gap-4 rounded-2xl bg-muted p-3">
        <img src="/photos/living.jpg" alt="" className="size-20 rounded-xl object-cover" />
        <div className="self-center">
          <p className="font-heading text-lg font-medium">A-frame in the pines</p>
          <p className="text-[15px]">{range(stay)}, {guestCount(guests)}</p>
          <p className="text-[15px]">{money(total)}{guests > 1 && `, or ${each.exact ? '' : 'about '}${money(each.amount)} each`}</p>
        </div>
      </div>
      <p role="status" className="mt-3 text-sm text-muted-foreground">
        {result === 'copied' && 'Paste it in your group chat.'}
        {result === 'failed' && <>Your browser blocked the copy. Here’s the link: <span className="break-all select-all">{link}</span></>}
      </p>
    </Sheet>
  )
}
