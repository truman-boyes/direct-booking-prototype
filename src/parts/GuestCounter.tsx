import { Minus, Plus } from 'lucide-react'
import { guestCount } from '@/format'
import { RoundButton } from '@/parts/RoundButton'
import { MAX_GUESTS } from '@/pricing'

interface Props {
  guests: number
  onChange: (guests: number) => void
  className?: string
}

export function GuestCounter({ guests, onChange, className = '' }: Props) {
  return (
    <div className={`flex items-center justify-between rounded-2xl bg-accent py-2 pr-2 pl-4 ${className}`}>
      <div>
        <p className="font-medium" aria-live="polite">{guestCount(guests)}</p>
        <p className="text-sm text-muted-foreground">Same total for 1 to {MAX_GUESTS} guests</p>
      </div>
      <div className="flex">
        <RoundButton label="One less guest" disabled={guests === 1} onClick={() => onChange(guests - 1)}>
          <Minus className="size-5" />
        </RoundButton>
        <RoundButton label="One more guest" disabled={guests === MAX_GUESTS} onClick={() => onChange(guests + 1)}>
          <Plus className="size-5" />
        </RoundButton>
      </div>
    </div>
  )
}
