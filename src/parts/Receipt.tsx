import { day, money } from '@/format'
import { quote, type Stay } from '@/pricing'

function Line({ label, amount, strong }: { label: string; amount: number; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? 'font-semibold' : ''}`}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{money(amount)}</dd>
    </div>
  )
}

export function Receipt({ stay }: { stay: Stay }) {
  const q = quote(stay)
  return (
    <dl className="grid gap-2.5 text-[15px]">
      <Line label={q.nightlyRate ? `${q.nights} nights at ${money(q.nightlyRate)}` : `${q.nights} nights`} amount={q.room} />
      <Line label="Cleaning" amount={q.cleaning} />
      <Line label="Service" amount={q.service} />
      <Line label="Damage protection" amount={q.damageProtection} />
      <Line label="Taxes" amount={q.taxes} />
      <Line label="Total" amount={q.total} strong />
    </dl>
  )
}

export function DueDates({ stay }: { stay: Stay }) {
  const q = quote(stay)
  return (
    <dl className="grid gap-2.5 text-[15px]">
      <Line label="Due today, when you book" amount={q.dueToday} strong />
      <Line label={`Due ${day(q.freeCancelUntil)}`} amount={q.dueLater} />
    </dl>
  )
}
