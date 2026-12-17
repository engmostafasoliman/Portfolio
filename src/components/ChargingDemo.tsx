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

const TARGETS: { id: Target; label: string; sub: string }[] = [
  { id: 'energy', label: `${ENERGY_TARGET_KWH} kWh`, sub: 'Energy' },
  { id: 'spend', label: `AED ${SPEND_TARGET_AED}`, sub: 'Spend' },
  { id: 'wallet', label: `AED ${WALLET_AED}`, sub: 'Wallet' },
]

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
      eyebrow="Live demo"
      title="Run a charging session"
      subtitle="A simulation of the OCPP 1.6J flow I built for the Easy Touch EV app. Start a session, watch the charger and server exchange real OCPP messages, then drop the app's connection mid-charge and see the session recover."
    >
      <Reveal className="grid items-start gap-10 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-14">
        {/* ── Phone: driver app ── */}
        <PhoneFrame screenClassName="bg-gradient-to-b from-neutral-900 to-black">
          <div className="relative flex h-full flex-col px-5 pb-8 pt-12 text-white">
            {/* Charger header */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-widest text-white/50">Charger AD-014</p>
                <p className="text-sm font-semibold">CCS2 · up to 60 kW</p>
              </div>
              <span
                aria-live="polite"
                className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold', STATUS_STYLE[sim.status])}
              >
                <span className={cn('h-1.5 w-1.5 rounded-full bg-current', charging && !reduce && 'animate-pulse')} />
                {sim.status}
              </span>
            </div>

            {/* Connection banner */}
            {!sim.appOnline && (
              <div role="status" className="mt-3 flex items-center gap-2 rounded-xl bg-amber-400/15 px-3 py-2 text-[11px] font-medium text-amber-200">
                <WifiOff className="h-3.5 w-3.5 shrink-0" />
                Connection lost · reconnecting… charging continues
              </div>
            )}
            {sim.appOnline && sim.reconciled && charging && (
              <div role="status" className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-400/15 px-3 py-2 text-[11px] font-medium text-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                Back online · session {sim.transactionId} restored
              </div>
            )}

            {/* Gauge */}
            <div className="relative mx-auto mt-4 aspect-square w-[78%]">
              <Gauge value={progress} charging={charging && sim.appOnline} reduce={reduce} />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                {idle && !sim.receipt ? (
                  <>
                    <PlugZap className="h-8 w-8 text-emerald-300" />
                    <p className="mt-1 text-xs text-white/60">Plugged in · ready</p>
                  </>
                ) : (
                  <>
                    <p className={cn('text-3xl font-bold tabular-nums', !sim.appOnline && 'text-white/50')}>{shownKwh.toFixed(2)}</p>
                    <p className="text-xs text-white/60">of {goal.toFixed(2)} kWh</p>
                  </>
                )}
              </div>
            </div>

            {/* Live stats */}
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                ['Power', `${sim.appPowerKw.toFixed(0)} kW`],
                ['Cost', `AED ${costAed(shownKwh).toFixed(2)}`],
                ['Time', `${minutes} min`],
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
                    <CheckCircle2 className="h-4 w-4" /> Session complete
                  </p>
                  <p className="mt-1 text-white/70">
                    {sim.receipt.kwh.toFixed(2)} kWh · AED {sim.receipt.aed.toFixed(2)} · {sim.receipt.minutes} min
                  </p>
                  <p className="text-white/50">{sim.receipt.reason}</p>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'reset' })}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2.5 text-sm font-semibold hover:bg-white/15"
                  >
                    <RotateCcw className="h-4 w-4" /> New session
                  </button>
                </div>
              ) : (
                <>
                  {idle && (
                    <div role="radiogroup" aria-label="Stop when" className="mb-3 grid grid-cols-3 gap-1.5">
                      {TARGETS.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          role="radio"
                          aria-checked={sim.target === t.id}
                          onClick={() => dispatch({ type: 'setTarget', target: t.id })}
                          className={cn(
                            'rounded-xl px-1 py-2 text-center ring-1 transition-colors',
                            sim.target === t.id ? 'bg-emerald-400/15 ring-emerald-400/60' : 'bg-white/5 ring-white/10 hover:bg-white/10',
                          )}
                        >
                          <span className="block text-[10px] uppercase tracking-wider text-white/50">{t.sub}</span>
                          <span className="block text-[12px] font-semibold">{t.label}</span>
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
                      <Zap className="h-4 w-4" /> Start charging
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'stop', reason: 'Remote' })}
                      disabled={!charging}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white/10 py-3 text-sm font-semibold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Square className="h-3.5 w-3.5 fill-current" />
                      {sim.status === 'Preparing' ? 'Preparing…' : sim.status === 'Finishing' ? 'Finishing…' : 'Stop charging'}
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
              <WifiOff className="h-4 w-4" /> Drop app connection
            </button>
            <span className="text-sm text-neutral-500 dark:text-neutral-400">
              {charging ? 'Try it while charging.' : 'Available once charging starts.'}
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-950 shadow-sm dark:border-neutral-800">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
              <p className="min-w-0 truncate font-mono text-xs text-neutral-400">OCPP 1.6J · charger ⇄ server · app link</p>
              <span className="flex shrink-0 gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
              </span>
            </div>
            <ol ref={logRef} className="h-[22rem] space-y-1 overflow-y-auto px-4 py-3 font-mono text-[11.5px] leading-relaxed" aria-label="OCPP message log">
              {sim.log.length === 0 ? (
                <li className="text-neutral-500">Waiting for a session… press Start charging on the phone.</li>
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
            <li><span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">cp→</span> charger to server</li>
            <li><span className="font-mono font-semibold text-sky-600 dark:text-sky-400">←cs</span> server to charger</li>
            <li><span className="font-mono font-semibold text-amber-600 dark:text-amber-300">app</span> driver app link</li>
          </ul>
          <p className="text-xs text-neutral-500 dark:text-neutral-500">
            Simulated in your browser: time runs ~75× faster, demo tariff AED {TARIFF_AED_PER_KWH.toFixed(2)}/kWh. Message names and connector states follow the OCPP 1.6J spec.
          </p>
        </div>
      </Reveal>
    </Section>
  )
}
