import { expect, test } from 'vitest'
import { addDays, isOpen, quote, SAMPLE_START } from './pricing'

test('sample stay matches the plan', () => {
  expect(quote(SAMPLE_START)).toMatchObject({
    end: '2027-03-15', room: 540, taxes: 70, total: 850,
    dueToday: 255, dueLater: 595, perPerson: 212.5, freeCancelUntil: '2027-02-26',
  })
})

test('the other two weekends match the plan', () => {
  expect(quote('2027-03-05').total).toBe(801)
  expect(quote('2027-03-19').total).toBe(899)
})

test('planned weekends are open, and close once taken', () => {
  for (const start of ['2027-03-05', '2027-03-12', '2027-03-19']) expect(isOpen(start)).toBe(true)
  expect(isOpen(SAMPLE_START, ['2027-03-13'])).toBe(false)
})

test('every open stay in March adds up', () => {
  for (let day = 0; day < 31; day++) {
    const start = addDays('2027-03-01', day)
    if (!isOpen(start)) continue
    const q = quote(start)
    expect(q.room + q.cleaning + q.service + q.damageProtection + q.taxes).toBe(q.total)
    expect(q.dueToday + q.dueLater).toBeCloseTo(q.total, 2)
  }
})
