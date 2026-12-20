// ── Local status ─────────────────────────────────────────────────────────────
// "Abu Dhabi 14:32 · Working hours" for the contact bar, so visitors abroad
// know what time it is here. Working hours are Mon–Fri 09:00–18:00 GST (the
// UAE weekend is Saturday–Sunday). Re-checks every 30 s.
import { useEffect, useState } from 'react'
import { useLang } from '@/i18n/lang'
import { cn } from '@/lib/utils'

const TZ = 'Asia/Dubai'

/** Abu Dhabi time (HH:MM) and whether it's working hours, a weekday evening, or the weekend. */
export function readClock() {
  const now = new Date()
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  const hour = Number(get('hour'))
  const weekend = get('weekday') === 'Sat' || get('weekday') === 'Sun'
  const state: 'working' | 'after' | 'weekend' = weekend ? 'weekend' : hour >= 9 && hour < 18 ? 'working' : 'after'
  return { time: `${get('hour')}:${get('minute')}`, state }
}

export function LocalStatus({ className }: { className?: string }) {
  const { t } = useLang()
  const [clock, setClock] = useState(readClock)

  useEffect(() => {
    const id = window.setInterval(() => setClock(readClock()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  const on = clock.state === 'working'
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', on ? 'bg-emerald-500' : 'bg-neutral-400 dark:bg-neutral-500')} />
      <span>
        {t.status.city}{' '}
        <span className="tabular-nums" dir="ltr">{clock.time}</span>
        {/* Phones show just the dot + time; the state is still read out */}
        <span className="sr-only sm:not-sr-only">
          <span aria-hidden="true"> · </span>
          {t.status[clock.state]}
        </span>
      </span>
    </span>
  )
}
