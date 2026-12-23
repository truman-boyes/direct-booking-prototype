import { ArrowLeft, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { day, guestCount, longDay, money, monthName, range } from '@/format'
import { NOT_CHARGED, PriceBar } from '@/parts/PriceBar'
import { addDays, canCheckIn, isOpen, MAX_GUESTS, MIN_NIGHTS, MONTHS, quote } from '@/pricing'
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
      <main className="min-h-0 flex-1 overflow-y-auto px-5 pt-3 pb-6">
        <button type="button" onClick={() => go('home')} className="-ml-2 flex h-11 cursor-pointer items-center gap-1.5 px-2 text-[15px]">
          <ArrowLeft className="size-4" /> Back to the home
        </button>

        <div aria-live="polite" className="mt-2">
          <h1 className="font-heading text-[1.75rem] leading-tight font-semibold">
            {checkIn ? `${day(checkIn)} to …` : range(stay)}
          </h1>
          <p className="mt-1 text-[15px] text-muted-foreground">
            {checkIn ? 'Now tap your checkout day, and you’ll see your full total.' : `${nights} nights. Tap a new check-in day to change it.`}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between rounded-2xl bg-muted py-2 pr-2 pl-4">
          <div>
            <p className="font-medium" aria-live="polite">{guestCount(guests)}</p>
            <p className="text-sm text-muted-foreground">Sleeps {MAX_GUESTS}. Same total for any number.</p>
          </div>
          <div className="flex">
            <RoundButton label="One less guest" disabled={guests === 1} onClick={() => setGuests(guests - 1)}>
              <Minus className="size-5" />
            </RoundButton>
            <RoundButton label="One more guest" disabled={guests === MAX_GUESTS} onClick={() => setGuests(guests + 1)}>
              <Plus className="size-5" />
            </RoundButton>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <RoundButton label="Earlier month" disabled={month === 0} onClick={() => setMonth(month - 1)}>
            <ChevronLeft className="size-5" />
          </RoundButton>
          <h2 className="font-heading text-lg font-medium" aria-live="polite">{monthName(MONTHS[month])}</h2>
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
            return (
              <span
                key={d}
                className={`${inside ? 'bg-primary/12' : ''} ${isStart && !checkIn ? 'rounded-l-full bg-primary/12' : ''} ${isEnd ? 'rounded-r-full bg-primary/12' : ''}`}
              >
                <button
                  type="button"
                  disabled={!open}
                  onClick={() => tap(d)}
                  aria-label={`${longDay(d)}${role}${open ? '' : ', not open'}`}
                  className={`mx-auto grid size-11 place-items-center rounded-full text-base tabular-nums ${
                    isStart || isEnd
                      ? 'bg-primary font-medium text-primary-foreground'
                      : open || inside
                        ? 'hover:bg-primary/15'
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

      {checkIn ? (
        <PriceBar title="Pick checkout" detail={`${day(checkIn)} to …`} action="Reserve" disabled note="Your total will include every fee." />
      ) : (
        <PriceBar
          title={money(total)}
          unit={`for ${nights} nights`}
          detail={`${range(stay)} · ${guestCount(guests)}`}
          action="Reserve"
          onAction={() => go('quote')}
          note={NOT_CHARGED}
        />
      )}
    </>
  )
}

function RoundButton({ label, ...props }: { label: string } & React.ComponentProps<'button'>) {
  return (
    <button
      type="button"
      aria-label={label}
      className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-foreground/8 disabled:cursor-default disabled:opacity-30"
      {...props}
    />
  )
}
