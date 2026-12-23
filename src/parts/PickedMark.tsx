import { Check } from 'lucide-react'

/** Every picked stay looks the same, on a card or in the full list. */
export const PICKED = 'bg-primary/6 ring-2 ring-primary ring-inset'

export function PickedMark() {
  return (
    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
      <Check className="size-4" aria-hidden />
    </span>
  )
}
