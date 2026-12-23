import { Button } from '@/components/ui/button'

interface Props {
  title: string
  unit?: string
  detail: string
  onEdit?: () => void
  action: string
  onAction?: () => void
  disabled?: boolean
  note: string
}

/** The bar for screens where the total could scroll out of sight. The quote and checkout don’t use it. */
export function PriceBar({ title, unit, detail, onEdit, action, onAction, disabled, note }: Props) {
  return (
    <footer className="shrink-0 border-t bg-background px-5 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0" aria-live="polite">
          <p className="truncate">
            <span className="font-heading text-xl font-semibold tabular-nums">{title}</span>
            {unit && <span className="text-sm"> {unit}</span>}
          </p>
          <p className="text-sm text-muted-foreground">
            {detail}
            {onEdit && (
              <>
                {' · '}
                <button type="button" onClick={onEdit} className="-m-2 cursor-pointer p-2 font-medium text-foreground underline underline-offset-4">
                  Edit<span className="sr-only"> dates and guests</span>
                </button>
              </>
            )}
          </p>
        </div>
        <Button
          type="button"
          onClick={onAction}
          disabled={disabled}
          className="h-12 min-w-28 px-6 text-base"
        >
          {action}
        </Button>
      </div>
      <p className="mt-2 text-[13px] text-muted-foreground">{note}</p>
    </footer>
  )
}

export const NOT_CHARGED = 'All fees included. You won’t be charged yet.'
