import { Check } from 'lucide-react'
import type { ReactNode } from 'react'

export function Status({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-[15px] font-medium text-primary">
      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
        <Check className="size-3.5" aria-hidden />
      </span>
      {children}
    </p>
  )
}
