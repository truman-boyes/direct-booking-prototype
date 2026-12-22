import type { Stay } from './pricing'

const part = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', ...options })

export const day = (iso: string) => part(iso, { month: 'short', day: 'numeric' })
export const longDay = (iso: string) => part(iso, { weekday: 'long', month: 'long', day: 'numeric' })
export const monthName = (month: string) => part(`${month}-01`, { month: 'long', year: 'numeric' })

export const range = ({ start, end }: Stay) =>
  start.slice(0, 7) === end.slice(0, 7) ? `${day(start)} to ${Number(end.slice(8))}` : `${day(start)} to ${day(end)}`

export const money = (amount: number) =>
  amount.toLocaleString('en-US', {
    style: 'currency', currency: 'USD', minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  })
