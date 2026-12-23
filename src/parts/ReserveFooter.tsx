import { Button } from '@/components/ui/button'

/** Floats over the calendar and the full list, where the total is already on screen. */
export function ReserveFooter({ disabled, onReserve }: { disabled?: boolean; onReserve: () => void }) {
  return (
    <footer className="glass-bar absolute inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-10 rounded-3xl p-3.5">
      <Button className="h-12 w-full text-base" disabled={disabled} onClick={onReserve}>Reserve</Button>
    </footer>
  )
}
