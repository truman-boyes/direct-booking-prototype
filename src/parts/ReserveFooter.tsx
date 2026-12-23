import { Button } from '@/components/ui/button'

/** Pinned under the calendar and the full list, where the total is already on screen. */
export function ReserveFooter({ disabled, onReserve }: { disabled?: boolean; onReserve: () => void }) {
  return (
    <footer className="shrink-0 border-t bg-background px-5 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
      <Button className="h-12 w-full text-base" disabled={disabled} onClick={onReserve}>Reserve</Button>
    </footer>
  )
}
