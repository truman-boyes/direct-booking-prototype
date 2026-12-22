import { money, range } from '@/format'
import type { Suggestion } from '@/stays'

export function StayRow({ stay, picked, onPick }: { stay: Suggestion; picked?: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      onClick={onPick}
      aria-current={picked || undefined}
      className={`-mx-3 flex w-[calc(100%+1.5rem)] cursor-pointer items-start justify-between gap-4 rounded-xl px-3 py-3 text-left hover:bg-muted ${picked ? 'bg-primary/8' : ''}`}
    >
      <span>
        <span className="font-heading block text-lg font-medium">{range(stay)}</span>
        <span className="block text-sm text-muted-foreground">{picked ? `Picked. ${stay.reason}` : stay.reason}</span>
      </span>
      <span className="font-heading text-lg font-medium tabular-nums">{money(stay.total)}</span>
    </button>
  )
}
