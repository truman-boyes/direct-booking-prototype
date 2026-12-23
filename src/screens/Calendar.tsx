import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { day, longDay, money, monthName, range } from '@/format'
import { GuestCounter } from '@/parts/GuestCounter'
import { ReserveFooter } from '@/parts/ReserveFooter'
import { RoundButton } from '@/parts/RoundButton'
import { addDays, canCheckIn, isOpen, MIN_NIGHTS, MONTHS, quote } from '@/pricing'
import type { Trip } from '@/trip'

function daysOf(month: string): string[] {
  const days: string[] = []
  for (let d = `${month}-01`; d.startsWith(month); d = addDays(d, 1)) days.push(d)
  return days
}

export function Calendar({ trip }: { trip: Trip }) {
  const { stay, guests, taken, go, setGuests } = trip
  const [month, setMonth] = useState(MONTHS.indexOf(stay.start.slice(0, 7)))
  /** Set while the guest has a check-in but no checkout. */
  const [checkIn, setCheckIn] = useState<string | null>(null)

  const days = daysOf(MONTHS[month])
  const blanks = new Date(`${days[0]}T00:00:00Z`).getUTCDay()
  const { total, nights } = quote(stay)

  const tap = (d: string) => {
    if (!checkIn || d === checkIn) {
      setCheckIn(checkIn ? null : d)
      return
    }
    setCheckIn(null)
    go('dates', { start: checkIn, end: d }, { replace: true })
  }

  return (
    <>
      <main className="min-h-0 flex-1 overflow-y-auto px-5 pt-3 pb-28">
        <button type="button" onClick={() => go('home')} className="-ml-2 flex h-11 cursor-pointer items-center gap-1.5 px-2 text-[15px]">
          <ArrowLeft className="size-4" /> Back to the home
        </button>

        <div aria-live="polite" className="mt-2">
          <h1 className="font-heading text-[2.15rem] leading-tight">
            {checkIn ? `${day(checkIn)} to …` : range(stay)}
          </h1>
          {!checkIn && (
            <p className="mt-1 text-[15px]">
              <strong className="font-heading text-2xl font-normal tabular-nums">{money(total)}</strong> for {nights} nights, every fee included
            </p>
          )}
          <p className="mt-1 text-[15px] text-muted-foreground">
            {checkIn ? 'Now tap your checkout day, and you’ll see your full total.' : 'Tap a new check-in day to change it.'}
          </p>
        </div>

        <GuestCounter guests={guests} onChange={setGuests} className="mt-5" />

        <div className="mt-4 flex items-center justify-between">
          <RoundButton label="Earlier month" disabled={month === 0} onClick={() => setMonth(month - 1)}>
            <ChevronLeft className="size-5" />
          </RoundButton>
          <h2 className="font-heading text-xl" aria-live="polite">{monthName(MONTHS[month])}</h2>
          <RoundButton label="Later month" disabled={month === MONTHS.length - 1} onClick={() => setMonth(month + 1)}>
            <ChevronRight className="size-5" />
          </RoundButton>
        </div>

        <div className="mt-2 grid grid-cols-7 gap-y-1 text-center">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((name) => (
            <span key={name} className="pb-1 text-xs text-muted-foreground">{name}</span>
          ))}
          {Array.from({ length: blanks }, (_, i) => <span key={i} />)}
          {days.map((d) => {
            const isStart = d === (checkIn ?? stay.start)
            const isEnd = !checkIn && d === stay.end
            const inside = !checkIn && d > stay.start && d < stay.end
            const open = checkIn
              ? d === checkIn || (d > checkIn && isOpen({ start: checkIn, end: d }, taken))
              : canCheckIn(d, taken)
            const role = isStart ? ', your check-in' : isEnd ? ', your checkout' : ''
            // The band starts and ends at the middle of the circles, so it never shows past them.
            return (
              <span
                key={d}
                className={`${inside ? 'bg-stay' : ''} ${isStart && !checkIn ? 'bg-linear-to-r from-transparent from-50% to-stay to-50%' : ''} ${isEnd ? 'bg-linear-to-l from-transparent from-50% to-stay to-50%' : ''}`}
              >
                <button
                  type="button"
                  disabled={!open}
                  onClick={() => tap(d)}
                  aria-label={`${longDay(d)}${role}${open ? '' : ', not open'}`}
                  className={`mx-auto grid size-11 place-items-center rounded-full text-base tabular-nums ${
                    isStart || isEnd
                      ? 'bg-stay font-medium ring-2 ring-picked ring-inset'
                      : open || inside
                        ? 'hover:bg-stay'
                        : 'text-muted-foreground/60 line-through'
                  } ${open ? 'cursor-pointer font-medium' : ''}`}
                >
                  {Number(d.slice(8))}
                </button>
              </span>
            )
          })}
        </div>

        <p className="mt-5 text-[15px] leading-relaxed">
          {checkIn
            ? 'Why no price yet? Some fees are charged once per stay, so the total depends on how long you stay.'
            : `Crossed-out days aren’t open for check-in. Stays are ${MIN_NIGHTS} nights or more.`}
        </p>
        {checkIn && (
          <button type="button" onClick={() => setCheckIn(null)} className="-ml-2 mt-1 cursor-pointer px-2 py-2 text-[15px] font-medium underline underline-offset-4">
            Keep {range(stay)} instead
          </button>
        )}
      </main>

      <ReserveFooter disabled={!!checkIn} onReserve={() => go('quote')} />
    </>
  )
}
