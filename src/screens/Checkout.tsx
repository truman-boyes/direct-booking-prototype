import { ArrowLeft } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { day, guestCount, money, range } from '@/format'
import { PriceBar } from '@/parts/PriceBar'
import { DueDates } from '@/parts/Receipt'
import { Status } from '@/parts/Status'
import { quote } from '@/pricing'
import type { Trip } from '@/trip'

const FIELDS = [
  { name: 'name', label: 'Name', type: 'text', sample: 'Dana Reyes' },
  { name: 'email', label: 'Email', type: 'email', sample: 'dana@example.com' },
  { name: 'phone', label: 'Phone', type: 'tel', sample: '303 555 0142' },
]

export function Checkout({ trip }: { trip: Trip }) {
  const { stay, guests, go } = trip
  const [missing, setMissing] = useState<string[]>([])
  const q = quote(stay)

  const pay = () => {
    trip.setSaved(false)
    go('booked', stay, { replace: true })
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const empty = FIELDS.filter(({ name }) => !String(data.get(name)).trim()).map(({ name }) => name)
    setMissing(empty)
    if (empty.length) (e.currentTarget.elements.namedItem(empty[0]) as HTMLInputElement).focus()
    else pay()
  }

  return (
    <>
      <main className="min-h-0 flex-1 overflow-y-auto px-5 pt-3 pb-8">
        <button type="button" onClick={() => go('quote')} className="-ml-2 flex h-11 cursor-pointer items-center gap-1.5 px-2 text-[15px]">
          <ArrowLeft className="size-4" /> Back to your quote
        </button>
        <h1 className="font-heading mt-2 text-[1.75rem] leading-tight font-semibold">Who’s booking?</h1>

        <div className="mt-4 flex gap-4">
          <img src="/photos/living.jpg" alt="" className="size-20 rounded-xl object-cover" />
          <div className="self-center text-[15px]">
            <p className="font-heading text-lg font-medium">A-frame in the pines</p>
            <p>{range(stay)}, {guestCount(guests)}</p>
            <p>{money(q.total)}, the same total as your quote</p>
          </div>
        </div>

        <form id="booking" noValidate onSubmit={submit} className="mt-6 grid gap-4">
          {FIELDS.map(({ name, label, type, sample }) => (
            <div key={name} className="grid gap-1.5">
              <label htmlFor={name} className="text-[15px] font-medium">{label}</label>
              <input
                id={name}
                name={name}
                type={type}
                defaultValue={sample}
                autoComplete="off"
                aria-invalid={missing.includes(name)}
                aria-describedby={missing.includes(name) ? `${name}-error` : undefined}
                className="h-12 rounded-xl border border-foreground/40 bg-background px-4 text-base outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/25 aria-invalid:border-destructive"
              />
              {missing.includes(name) && (
                <p id={`${name}-error`} className="text-sm text-destructive">Add your {label.toLowerCase()} to book.</p>
              )}
            </div>
          ))}
        </form>

        <h2 className="font-heading mt-8 mb-3 text-lg font-medium">When you pay</h2>
        <DueDates stay={stay} />
        <p className="mt-4 text-[15px]">Free to cancel until {day(q.freeCancelUntil)}.</p>

        <Button type="submit" form="booking" className="mt-6 h-12 w-full text-base">Choose payment</Button>
        <p className="mt-2 text-center text-sm text-muted-foreground">This prototype skips the payment step and books the stay.</p>
      </main>
    </>
  )
}

export function Booked({ trip }: { trip: Trip }) {
  const { stay, guests } = trip
  const q = quote(stay)
  return (
    <>
      <main className="min-h-0 flex-1 overflow-y-auto pb-8">
        <img src="/photos/window-bed.jpg" alt="Bed set into a big window, with snow outside" className="aspect-square w-full object-cover" />
        <div className="px-5 pt-5">
          <h1 className="font-heading text-[1.75rem] leading-tight font-semibold">You’re booked, Dana</h1>
          <p className="mt-2 mb-4 text-[15px] leading-relaxed">
            The A-frame is yours, {range(stay)}, for {guestCount(guests)}. You paid {money(q.dueToday)} today. The other {money(q.dueLater)} is
            due {day(q.freeCancelUntil)}.
          </p>
          <Status>Free to cancel until {day(q.freeCancelUntil)}</Status>
        </div>
      </main>
      <PriceBar
        title={money(q.total)}
        unit={`for ${q.nights} nights`}
        detail={`${range(stay)} · ${guestCount(guests)}`}
        action="See home"
        onAction={() => trip.go('home')}
        note="The total never changed, from your quote to here."
      />
    </>
  )
}
