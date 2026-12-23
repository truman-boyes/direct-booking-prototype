import { Popover } from '@base-ui/react/popover'
import { Info } from 'lucide-react'

/** Opens on tap, since phones have no hover. */
export function BestPriceInfo() {
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label="Why booking direct costs less"
        className="-my-3 inline-grid size-9 cursor-pointer place-items-center rounded-full align-middle text-foreground outline-none focus-visible:ring-3 focus-visible:ring-primary/40"
      >
        <Info className="size-4.5" strokeWidth={1.75} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" sideOffset={4} collisionPadding={20} className="z-50">
          <Popover.Popup className="max-w-72 rounded-2xl bg-foreground px-4 py-3 text-sm leading-relaxed text-background shadow-lg outline-none motion-safe:animate-in motion-safe:fade-in">
            <Popover.Description>
              Other travel sites add their own fees to this home. Book direct with Evolve and you don’t pay them.
            </Popover.Description>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
