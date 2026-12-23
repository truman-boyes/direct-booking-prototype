// All prices and dates are made up for the case study.
// Every screen reads its numbers from here so totals can't disagree.

export interface Stay {
  start: string
  end: string
}

/** The total is the same for any number of guests the home sleeps. */
export const MAX_GUESTS = 4
export const DEFAULT_GUESTS = 2
export const MIN_NIGHTS = 2

const FEES = { cleaning: 130, service: 60, damageProtection: 50 }
const TAX_RATE = 0.09
const DEPOSIT_RATE = 0.3
const FREE_CANCEL_DAYS = 14

const WEEKDAY_RATE = 150
const RATES: Record<string, number> = {
  '2027-02-12': 175, '2027-02-13': 175, '2027-02-14': 175,
  '2027-02-26': 160, '2027-02-27': 160, '2027-02-28': 160,
  '2027-03-05': 165, '2027-03-06': 165, '2027-03-07': 165,
  '2027-03-12': 180, '2027-03-13': 180, '2027-03-14': 180,
  '2027-03-19': 195, '2027-03-20': 195, '2027-03-21': 195,
}

const BOOKED_NIGHTS = new Set([
  '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07',
  '2027-01-15', '2027-01-16', '2027-01-17', '2027-01-29', '2027-01-30',
  '2027-02-05', '2027-02-06', '2027-02-07', '2027-02-19', '2027-02-20', '2027-02-21',
  '2027-03-01', '2027-03-02', '2027-03-09', '2027-03-10', '2027-03-16', '2027-03-17',
  '2027-03-26', '2027-03-27', '2027-03-28',
  '2027-04-02', '2027-04-03', '2027-04-04', '2027-04-16', '2027-04-17',
])

/** The calendar covers these months. Nothing outside them can be booked. */
export const MONTHS = ['2027-01', '2027-02', '2027-03', '2027-04']
const LAST_NIGHT = '2027-04-30'

export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function nightsOf({ start, end }: Stay): string[] {
  const nights: string[] = []
  for (let night = start; night < end; night = addDays(night, 1)) nights.push(night)
  return nights
}

export const sameStay = (a?: Stay | null, b?: Stay | null) =>
  !!a && !!b && a.start === b.start && a.end === b.end

/** `taken` is a stay someone else booked while the group was deciding. */
export function nightIsOpen(night: string, taken?: Stay | null): boolean {
  if (night < `${MONTHS[0]}-01` || night > LAST_NIGHT || BOOKED_NIGHTS.has(night)) return false
  return !taken || night < taken.start || night >= taken.end
}

export function isOpen(stay: Stay, taken?: Stay | null): boolean {
  const nights = nightsOf(stay)
  return nights.length >= MIN_NIGHTS && nights.every((night) => nightIsOpen(night, taken))
}

export const canCheckIn = (day: string, taken?: Stay | null) =>
  isOpen({ start: day, end: addDays(day, MIN_NIGHTS) }, taken)

/** One guest's part of the total. Rounded to the dollar when it doesn't split to the cent. */
export function share(total: number, guests: number) {
  const exact = (total * 100) % guests === 0
  return { amount: exact ? total / guests : Math.round(total / guests), exact }
}

export function quote({ start, end }: Stay) {
  const rates = nightsOf({ start, end }).map((night) => RATES[night] ?? WEEKDAY_RATE)
  const room = rates.reduce((sum, rate) => sum + rate, 0)
  const beforeTax = room + FEES.cleaning + FEES.service + FEES.damageProtection
  const taxes = Math.round(beforeTax * TAX_RATE)
  const total = beforeTax + taxes
  const dueToday = Math.round(total * DEPOSIT_RATE * 100) / 100
  return {
    nights: rates.length,
    /** Set only when every night costs the same. */
    nightlyRate: rates.every((rate) => rate === rates[0]) ? rates[0] : undefined,
    room,
    ...FEES,
    taxes,
    total,
    dueToday,
    dueLater: Math.round((total - dueToday) * 100) / 100,
    /** The rest is due the same day free cancellation ends. */
    freeCancelUntil: addDays(start, -FREE_CANCEL_DAYS),
  }
}
