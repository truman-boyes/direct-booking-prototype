import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}

export function Sheet({ title, onClose, children, footer }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    panel.current?.focus()
    return () => before?.focus()
  }, [])

  return (
    <div
      className="absolute inset-0 z-20 flex flex-col justify-end bg-black/40 motion-safe:animate-in motion-safe:fade-in"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
        if (e.key !== 'Tab') return
        const items = panel.current?.querySelectorAll<HTMLElement>('button, a[href], input')
        if (!items?.length) return
        const edge = e.shiftKey ? items[0] : items[items.length - 1]
        const atStart = e.shiftKey && document.activeElement === panel.current
        if (document.activeElement !== edge && !atStart) return
        e.preventDefault()
        ;(e.shiftKey ? items[items.length - 1] : items[0]).focus()
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="flex max-h-[92%] flex-col rounded-t-3xl bg-background outline-none motion-safe:animate-in motion-safe:slide-in-from-bottom-8"
      >
        <header className="flex shrink-0 items-center justify-between px-5 pt-4 pb-1">
          <h2 className="font-heading text-xl font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2.5 grid size-11 cursor-pointer place-items-center rounded-full hover:bg-muted">
            <X className="size-5" />
          </button>
        </header>
        <div className="min-h-0 overflow-y-auto px-5 pb-5">{children}</div>
        {footer && (
          <footer className="shrink-0 border-t px-5 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))]">{footer}</footer>
        )}
      </div>
    </div>
  )
}
