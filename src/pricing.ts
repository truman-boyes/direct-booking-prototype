// All prices and dates are made up for the case study.
// Every screen reads its numbers from here so totals can't disagree.

export const STAY_NIGHTS = 3
export const GUESTS = 4

const FEES = { cleaning: 130, service: 60, damageProtection: 50 }
const TAX_RATE = 0.09
const DEPOSIT_RATE = 0.3
const FREE_CANCEL_DAYS = 14

const WEEKDAY_RATE = 150
const RATES: Record<string, number> = {
  '2027-03-05': 165, '2027-03-06': 165, '2027-03-07': 165,
  '2027-03-12': 180, '2027-03-13': 180, '2027-03-14': 180,
  '2027-03-19': 195, '2027-03-20': 195, '2027-03-21': 195,
}

const BOOKED_NIGHTS = new Set([
  '2027-03-01', '2027-03-02', '2027-03-09', '2027-03-10',
  '2027-03-16', '2027-03-17',
  '2027-03-26', '2027-03-27', '2027-03-28',
])

export const SAMPLE_START = '2027-03-12'

export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

function nightsFrom(start: string): string[] {
  return Array.from({ length: STAY_NIGHTS }, (_, i) => addDays(start, i))
}

/** `taken` holds nights someone else booked while the group was deciding. */
export function isOpen(start: string, taken: readonly string[] = []): boolean {
  return nightsFrom(start).every((n) => !BOOKED_NIGHTS.has(n) && !taken.includes(n))
}

export function quote(start: string) {
  const room = nightsFrom(start).reduce((sum, n) => sum + (RATES[n] ?? WEEKDAY_RATE), 0)
  const beforeTax = room + FEES.cleaning + FEES.service + FEES.damageProtection
  const taxes = Math.round(beforeTax * TAX_RATE)
  const total = beforeTax + taxes
  const dueToday = Math.round(total * DEPOSIT_RATE * 100) / 100
  const freeCancelUntil = addDays(start, -FREE_CANCEL_DAYS)
  return {
    start,
    end: addDays(start, STAY_NIGHTS),
    room,
    ...FEES,
    taxes,
    total,
    dueToday,
    dueLater: Math.round((total - dueToday) * 100) / 100,
    dueLaterOn: freeCancelUntil,
    freeCancelUntil,
    perPerson: total / GUESTS,
  }
}
