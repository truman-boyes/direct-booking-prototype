import { Check } from 'lucide-react'

/** Every picked stay looks the same, on a card or in the full list. */
export const PICKED = 'bg-accent ring-2 ring-picked ring-inset'

export function PickedMark() {
  return <Check className="size-5 shrink-0 text-picked" strokeWidth={1.75} aria-hidden />
}
