// ── ChargingDemo ─────────────────────────────────────────────────────────────
// "Live demo" section: an interactive EV charging session in a phone, modelled
// on the OCPP 1.6J flow behind the Easy Touch EV app. The phone shows the
// driver's view (connector state, live meter, cost, target); the console beside
// it shows the OCPP frames between charger and server as they happen. A
// "Drop connection" control cuts the app's link mid-charge to show session
// recovery. All logic lives in lib/chargingSim.ts; this file is UI + timers.
import { useEffect, useReducer, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, PlugZap, RotateCcw, Square, WifiOff, Zap } from 'lucide-react'
import { Section } from './Section'
import { Reveal } from './Reveal'
import { PhoneFrame } from './PhoneFrame'
import { cn } from '@/lib/utils'
import { useLang } from '@/i18n/lang'
import {
  ENERGY_TARGET_KWH,
  SPEND_TARGET_AED,
  TARIFF_AED_PER_KWH,
  TICK_MS,
  WALLET_AED,
  costAed,
  initialSim,
  simReducer,
  targetKwh,
  type ConnectorStatus,
  type Target,
} from '@/lib/chargingSim'

const STATUS_STYLE: Record<ConnectorStatus, string> = {
  Available: 'bg-white/10 text-white/80',
  Preparing: 'bg-amber-400/15 text-amber-300',
  Charging: 'bg-emerald-400/15 text-emerald-300',
  Finishing: 'bg-sky-400/15 text-sky-300',
}

const TARGET_IDS: Target[] = ['energy', 'spend', 'wallet']

function Gauge({ value, charging, reduce }: { value: number; charging: boolean; reduce: boolean | null }) {
  const r = 70
  const c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90" aria-hidden="true">
      <circle cx="90" cy="90" r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="12" />
      <motion.circle
        cx="90"
        cy="90"
        r={r}
        fill="none"
        stroke="url(#gaugeGrad)"
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={c}
        animate={{ strokeDashoffset: c * (1 - Math.min(1, value)) }}
        transition={{ duration: reduce ? 0 : 0.4, ease: 'linear' }}
        style={{ filter: charging ? 'drop-shadow(0 0 6px rgba(52,211,153,.55))' : undefined }}
      />
      <defs>
        <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#34d399" />
          <stop offset="1" stopColor="#14b8a6" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export default function ChargingDemo() {
  const reduce = useReducedMotion()
  const { t, lang } = useLang()
  const d = t.demo
  // Arabic copy reads badly in a monospace face; the OCPP frames stay mono.
  const uiMono = lang === 'ar' ? 'font-sans' : 'font-mono'
  // Target chips: value in the active language's units.
  const targetLabel = (id: Target) =>
    id === 'energy' ? d.kwh(String(ENERGY_TARGET_KWH)) : d.aed(String(id === 'spend' ? SPEND_TARGET_AED : WALLET_AED))
  const [sim, dispatch] = useReducer(simReducer, undefined, () => initialSim('energy'))
  const goal = targetKwh(sim.target)
  const logRef = useRef<HTMLOListElement>(null)

  // Drive the state machine with timers.
  useEffect(() => {
    if (sim.status === 'Preparing') {
      const t = window.setTimeout(() => dispatch({ type: 'beginCharging' }), 1200)
      return () => window.clearTimeout(t)
    }
    if (sim.status === 'Charging') {
      const t = window.setInterval(() => dispatch({ type: 'tick' }), TICK_MS)
      return () => window.clearInterval(t)
    }
    if (sim.status === 'Finishing') {
      const t = window.setTimeout(() => dispatch({ type: 'finish' }), 1500)
      return () => window.clearTimeout(t)
    }
  }, [sim.status])

  // Server-side stop once the target is reached.
  useEffect(() => {
    if (sim.status === 'Charging' && sim.energyKwh >= goal - 1e-6) dispatch({ type: 'stop', reason: 'Target' })
  }, [sim.status, sim.energyKwh, goal])

  // Keep the console scrolled to the newest frame (inside the console only).
  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [sim.log.length])

  const shownKwh = sim.appEnergyKwh
  const progress = shownKwh / goal
  const minutes = Math.round(sim.simSeconds / 60)
  const charging = sim.status === 'Charging'
  const idle = sim.status === 'Available'

  return (
    <Section
      id="demo"
      eyebrow={d.eyebrow}
      title={d.title}
      subtitle={d.subtitle}
    >
      <Reveal className="grid items-start gap-10 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-14">
        {/* ── Phone: driver app ── */}
        <PhoneFrame screenClassName="bg-gradient-to-b from-neutral-900 to-black">
          <div className="relative flex h-full flex-col px-5 pb-8 pt-12 text-white">
            {/* Charger header */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-widest text-white/50">{d.charger}</p>
                <p className="text-sm font-semibold">{d.connector}</p>
              </div>
              <span
                aria-live="polite"
                className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold', STATUS_STYLE[sim.status])}
              >
                <span className={cn('h-1.5 w-1.5 rounded-full bg-current', charging && !reduce && 'animate-pulse')} />
                {d.status[sim.status]}
              </span>
            </div>

            {/* Connection banner */}
            {!sim.appOnline && (
              <div role="status" className="mt-3 flex items-center gap-2 rounded-xl bg-amber-400/15 px-3 py-2 text-[11px] font-medium text-amber-200">
                <WifiOff className="h-3.5 w-3.5 shrink-0" />
                {d.lost}
              </div>
            )}
            {sim.appOnline && sim.reconciled && charging && (
              <div role="status" className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-400/15 px-3 py-2 text-[11px] font-medium text-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                {d.restored(sim.transactionId)}
              </div>
            )}

            {/* Gauge */}
            <div className="relative mx-auto mt-4 aspect-square w-[78%]">
              <Gauge value={progress} charging={charging && sim.appOnline} reduce={reduce} />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                {idle && !sim.receipt ? (
                  <>
                    <PlugZap className="h-8 w-8 text-emerald-300" />
                    <p className="mt-1 text-xs text-white/60">{d.ready}</p>
                  </>
                ) : (
                  <>
                    <p className={cn('text-3xl font-bold tabular-nums', !sim.appOnline && 'text-white/50')}>{shownKwh.toFixed(2)}</p>
                    <p className="text-xs text-white/60">{d.of(goal.toFixed(2))}</p>
                  </>
                )}
              </div>
            </div>

            {/* Live stats */}
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                [d.power, d.kw(sim.appPowerKw.toFixed(0))],
                [d.cost, d.aed(costAed(shownKwh).toFixed(2))],
                [d.time, d.min(minutes)],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-white/5 px-1 py-2">
                  <dt className="text-[10px] uppercase tracking-wider text-white/50">{k}</dt>
                  <dd className="text-[13px] font-semibold tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>

            {/* Controls / receipt */}
            <div className="mt-auto">
              {sim.receipt && idle ? (
                <div className="rounded-2xl bg-white/5 p-3 text-[12px]">
                  <p className="flex items-center gap-1.5 font-semibold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" /> {d.complete}
                  </p>
                  <p className="mt-1 text-white/70">
                    {sim.receipt.kwh.toFixed(2)} kWh · {d.aed(sim.receipt.aed.toFixed(2))} · {d.min(sim.receipt.minutes)}
                  </p>
                  <p className="text-white/50">
                    {sim.receipt.reason === 'Target' ? d.reasonTarget(targetLabel(sim.target)) : d.reasonDriver}
                  </p>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'reset' })}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2.5 text-sm font-semibold hover:bg-white/15"
                  >
                    <RotateCcw className="h-4 w-4" /> {d.newSession}
                  </button>
                </div>
              ) : (
                <>
                  {idle && (
                    <div role="radiogroup" aria-label={d.stopWhen} className="mb-3 grid grid-cols-3 gap-1.5">
                      {TARGET_IDS.map((id) => (
                        <button
                          key={id}
                          type="button"
                          role="radio"
                          aria-checked={sim.target === id}
                          onClick={() => dispatch({ type: 'setTarget', target: id })}
                          className={cn(
                            'rounded-xl px-1 py-2 text-center ring-1 transition-colors',
                            sim.target === id ? 'bg-emerald-400/15 ring-emerald-400/60' : 'bg-white/5 ring-white/10 hover:bg-white/10',
                          )}
                        >
                          <span className="block text-[10px] uppercase tracking-wider text-white/50">{d.targets[id]}</span>
                          <span className="block text-[12px] font-semibold">{targetLabel(id)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {idle ? (
                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'start' })}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 hover:from-emerald-600 hover:to-teal-700"
                    >
                      <Zap className="h-4 w-4" /> {d.start}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'stop', reason: 'Remote' })}
                      disabled={!charging}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white/10 py-3 text-sm font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Square className="h-3.5 w-3.5 fill-current" />
                      {sim.status === 'Preparing' ? d.preparing : sim.status === 'Finishing' ? d.finishing : d.stop}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </PhoneFrame>

        {/* ── Console ── */}
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => dispatch({ type: 'drop' })}
              disabled={!charging || !sim.appOnline}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-500/20"
            >
              <WifiOff className="h-4 w-4" /> {d.drop}
            </button>
            <span className="text-sm text-neutral-500 dark:text-neutral-400">
              {charging ? d.dropHintOn : d.dropHintOff}
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-950 shadow-sm dark:border-neutral-800">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
              <p className={cn('min-w-0 truncate text-xs text-neutral-400', uiMono)}>{d.console}</p>
              <span className="flex shrink-0 gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
              </span>
            </div>
            <ol ref={logRef} className="h-[22rem] space-y-1 overflow-y-auto px-4 py-3 font-mono text-[11.5px] leading-relaxed" aria-label={d.logLabel} dir="ltr">
              {sim.log.length === 0 ? (
                <li className={cn('text-neutral-500', uiMono)} dir="auto">{d.waiting}</li>
              ) : (
                sim.log.map((e) => (
                  <li key={e.id} className="flex gap-2">
                    <span className="shrink-0 tabular-nums text-neutral-600">{e.at}</span>
                    <span
                      className={cn(
                        'w-9 shrink-0 font-semibold',
                        e.dir === 'cp→' && 'text-emerald-400',
                        e.dir === '←cs' && 'text-sky-400',
                        e.dir === 'app' && 'text-amber-300',
                      )}
                    >
                      {e.dir}
                    </span>
                    <span className={cn('min-w-0 break-all', e.dir === 'app' ? 'text-amber-100/90' : 'text-neutral-300')}>{e.text}</span>
                  </li>
                ))
              )}
            </ol>
          </div>

          <ul className="grid gap-2 text-sm text-neutral-600 dark:text-neutral-400 sm:grid-cols-3">
            <li><span dir="ltr" className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">cp→</span> {d.legendCp}</li>
            <li><span dir="ltr" className="font-mono font-semibold text-sky-600 dark:text-sky-400">←cs</span> {d.legendCs}</li>
            <li><span dir="ltr" className="font-mono font-semibold text-amber-600 dark:text-amber-300">app</span> {d.legendApp}</li>
          </ul>
          <p className="text-xs text-neutral-500 dark:text-neutral-500">
            {d.footnote(TARIFF_AED_PER_KWH.toFixed(2))}
          </p>
        </div>
      </Reveal>
    </Section>
  )
}
