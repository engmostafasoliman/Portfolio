// ── Badge ────────────────────────────────────────────────────────────────────
// Small copper pill used for tech-stack tags and skill items.
import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Small pill used for tech-stack tags. */
export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        'border-copper-200 bg-copper-50 text-copper-700',
        'dark:border-copper-500/20 dark:bg-copper-500/10 dark:text-copper-300',
        className,
      )}
    >
      {children}
    </span>
  )
}
