import { expect, test } from 'vitest'
import { addDays, canCheckIn, isOpen, quote, share } from './pricing'
import { cardStays, mostBooked, suggestedStays } from './stays'

const main = { start: '2027-03-12', end: '2027-03-15' }

test('the main stay matches the plan', () => {
  expect(quote(main)).toMatchObject({
    nights: 3, nightlyRate: 180, room: 540, taxes: 70, total: 850,
    dueToday: 255, dueLater: 595, freeCancelUntil: '2027-02-26',
  })
})

test('shares split to the cent, or say they are rounded', () => {
  expect(share(850, 4)).toEqual({ amount: 212.5, exact: true })
  expect(share(850, 3)).toEqual({ amount: 283, exact: false })
  expect(share(850, 1)).toEqual({ amount: 850, exact: true })
})

test('every open stay adds up, at any length', () => {
  let checked = 0
  for (let i = 0; i < 118; i++) {
    const start = addDays('2027-01-01', i)
    for (let nights = 2; nights <= 7; nights++) {
      const stay = { start, end: addDays(start, nights) }
      if (!isOpen(stay)) continue
      const q = quote(stay)
      expect(q.room + q.cleaning + q.service + q.damageProtection + q.taxes).toBe(q.total)
      expect(q.dueToday + q.dueLater).toBeCloseTo(q.total, 2)
      expect(q.freeCancelUntil > '2026-12-22').toBe(true)
      checked++
    }
  }
  expect(checked).toBeGreaterThan(100)
})

test('stays need two open nights', () => {
  expect(isOpen({ start: '2027-03-12', end: '2027-03-13' })).toBe(false)
  expect(canCheckIn('2027-03-08')).toBe(false)
  expect(isOpen({ start: '2027-03-05', end: '2027-03-09' })).toBe(true)
  expect(isOpen({ start: '2027-03-05', end: '2027-03-10' })).toBe(false)
})

test('the full list runs from highest total to lowest', () => {
  expect(suggestedStays().map((s) => s.total)).toEqual([899, 850, 834, 801, 785, 752])
})

test('the stated reasons are true', () => {
  const all = suggestedStays()
  expect(mostBooked(all)).toMatchObject(main)
  expect(all.find((s) => s.start === '2027-03-05')?.reason).toBe('$49 less than a usual March weekend.')
  expect(all.find((s) => s.start === '2027-02-26')?.reason).toBe('$65 less than a usual March weekend.')
  for (let i = 0; i < 118; i++) {
    const stay = { start: addDays('2027-01-01', i), end: addDays('2027-01-01', i + 3) }
    if (isOpen(stay)) expect(quote(stay).total).toBeGreaterThanOrEqual(752)
  }
})

test('cards start with the most booked stay, and move on when it is taken', () => {
  expect(cardStays(suggestedStays()).map((s) => s.total)).toEqual([850, 899, 801, 752])
  const left = suggestedStays(main)
  expect(left).toHaveLength(5)
  expect(mostBooked(left).start).toBe('2027-03-19')
  expect(mostBooked(left).reason).toMatch(/^Most booked/)
})
