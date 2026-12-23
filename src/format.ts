import type { Stay } from './pricing'

const part = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', ...options })

export const day = (iso: string) => part(iso, { month: 'short', day: 'numeric' })
export const longDay = (iso: string) => part(iso, { weekday: 'long', month: 'long', day: 'numeric' })
export const monthName = (month: string) => part(`${month}-01`, { month: 'long', year: 'numeric' })

/** "Mar 12 to 15", joined with non-breaking spaces so it never splits across lines. */
export const range = ({ start, end }: Stay) =>
  `${day(start)} to ${start.slice(0, 7) === end.slice(0, 7) ? Number(end.slice(8)) : day(end)}`.replaceAll(' ', '\u00a0')

export const money = (amount: number) =>
  amount.toLocaleString('en-US', {
    style: 'currency', currency: 'USD', minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  })

/** "2 guests", kept on one line. */
export const guestCount = (guests: number) => `${guests}\u00a0${guests === 1 ? 'guest' : 'guests'}`
