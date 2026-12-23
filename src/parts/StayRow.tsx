import { money, range } from '@/format'
import { PICKED, PickedMark } from '@/parts/PickedMark'
import type { Suggestion } from '@/stays'

export function StayRow({ stay, picked, onPick }: { stay: Suggestion; picked?: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={picked}
      className={`-mx-3 flex w-[calc(100%+1.5rem)] cursor-pointer items-start justify-between gap-4 rounded-2xl px-3 py-3 text-left ${picked ? PICKED : 'hover:bg-muted'}`}
    >
      <span>
        <span className="font-heading flex items-center gap-2 text-lg font-medium">
          {range(stay)}
          {picked && <PickedMark />}
        </span>
        <span className="block text-sm text-muted-foreground">{stay.reason}</span>
      </span>
      <span className="font-heading text-lg font-medium tabular-nums">{money(stay.total)}</span>
    </button>
  )
}
