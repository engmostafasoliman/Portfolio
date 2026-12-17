// ── Card ─────────────────────────────────────────────────────────────────────
// Rounded surface with a subtle hover lift; wraps project / web / skill content.
import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'rounded-2xl border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1',
        'border-neutral-200 hover:border-copper-300 hover:shadow-lg hover:shadow-copper-500/5',
        'dark:border-neutral-800 dark:bg-neutral-900/50 dark:hover:border-copper-500/40 dark:hover:shadow-copper-500/10',
        className,
      )}
    >
      {children}
    </div>
  )
}
