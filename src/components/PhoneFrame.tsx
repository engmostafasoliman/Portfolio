// ── PhoneFrame ───────────────────────────────────────────────────────────────
// Reusable phone shell (bezel, side buttons, dynamic island, status bar, home
// indicator) used by the home-screen Projects section and the OCPP demo.
// The status-bar clock shows Abu Dhabi time. If `onHome` is given, the home
// indicator becomes a button that returns to the home screen.
import { useEffect, useState, type ReactNode } from 'react'
import { BatteryFull, Signal, Wifi } from 'lucide-react'
import { cn } from '@/lib/utils'

const abuDhabiTime = () =>
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' }).format(new Date())

type PhoneFrameProps = {
  children: ReactNode
  className?: string
  screenClassName?: string
  /** Colour of status-bar text/icons: light for dark screens, dark for light ones. */
  statusTone?: 'light' | 'dark'
  onHome?: () => void
  homeLabel?: string
}

export function PhoneFrame({
  children,
  className,
  screenClassName,
  statusTone = 'light',
  onHome,
  homeLabel = 'Go to home screen',
}: PhoneFrameProps) {
  const [time, setTime] = useState(abuDhabiTime)
  useEffect(() => {
    const id = window.setInterval(() => setTime(abuDhabiTime()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  const tone = statusTone === 'light' ? 'text-white' : 'text-neutral-900'
  const indicator = statusTone === 'light' ? 'bg-white/80' : 'bg-neutral-900/70'

  return (
    <div
      className={cn(
        'relative mx-auto aspect-[9/19.5] w-full max-w-[300px] rounded-[3rem] bg-neutral-900 p-[11px] shadow-2xl shadow-black/30 ring-1 ring-neutral-700/70 dark:bg-neutral-800 dark:ring-neutral-600/60',
        className,
      )}
    >
      {/* Side buttons */}
      <span aria-hidden="true" className="absolute -left-[3px] top-[20%] h-8 w-[3px] rounded-l bg-neutral-700" />
      <span aria-hidden="true" className="absolute -left-[3px] top-[29%] h-14 w-[3px] rounded-l bg-neutral-700" />
      <span aria-hidden="true" className="absolute -right-[3px] top-[26%] h-20 w-[3px] rounded-r bg-neutral-700" />

      <div className={cn('relative h-full w-full overflow-hidden rounded-[2.4rem]', screenClassName)}>
        {/* Status bar */}
        <div
          aria-hidden="true"
          className={cn('pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-7 pt-3.5 text-[12px] font-semibold', tone)}
        >
          <span className="tabular-nums">{time}</span>
          <span className="absolute left-1/2 top-2.5 h-[26px] w-[90px] -translate-x-1/2 rounded-full bg-black" />
          <span className="flex items-center gap-1">
            <Signal className="h-3.5 w-3.5" />
            <Wifi className="h-3.5 w-3.5" />
            <BatteryFull className="h-4 w-4" />
          </span>
        </div>

        {children}

        {/* Home indicator */}
        {onHome ? (
          <button
            type="button"
            onClick={onHome}
            aria-label={homeLabel}
            className="absolute bottom-1 left-1/2 z-30 flex h-6 w-36 -translate-x-1/2 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper-400"
          >
            <span className={cn('h-1.5 w-28 rounded-full', indicator)} />
          </button>
        ) : (
          <span aria-hidden="true" className={cn('absolute bottom-2 left-1/2 z-30 h-1.5 w-28 -translate-x-1/2 rounded-full', indicator)} />
        )}
      </div>
    </div>
  )
}
