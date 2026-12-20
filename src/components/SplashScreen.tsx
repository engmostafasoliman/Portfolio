// ── SplashScreen ─────────────────────────────────────────────────────────────
// Intro overlay styled as a phone "booting" the portfolio: the device rises in,
// its screen lights up with a status bar, the portrait app icon pops (with a light sweep), the name and
// role type in, and a launch bar fills — then the phone zooms toward the viewer
// and fades to reveal the page.
// • Plays once per browser session (sessionStorage), so in-page reloads and
//   return visits in the same tab aren't slowed down.
// • Any click, tap, or key press skips it.
// • Under reduced motion it shows the finished screen briefly, with no movement.
// • Locks page scroll while visible.
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion'
import { BatteryFull, Signal, Wifi } from 'lucide-react'
import { useProfile } from '@/i18n/content'
import { useLang } from '@/i18n/lang'
import { asset } from '@/lib/utils'

const SEEN_KEY = 'intro-seen'
/** Fired on window once the intro has faded out (CanvasBackground waits for it). */
export const SPLASH_DONE = 'portfolio:splash-done'
const DURATION_MS = 2900
const REDUCED_DURATION_MS = 700

function alreadySeen(): boolean {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

function markSeen() {
  try {
    window.sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    /* storage unavailable (private mode etc.) — the intro just plays again */
  }
}

/** "9:41"-style clock for the status bar, from the visitor's local time. */
function clock(): string {
  const d = new Date()
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function SplashScreen() {
  const reduce = useReducedMotion()
  const profile = useProfile()
  const { t, lang } = useLang()
  // While the intro covers the page, <html data-splash="on"> tells the
  // background canvas not to animate underneath it (that doubled the paint work).
  const [visible, setVisible] = useState(() => {
    const show = !alreadySeen()
    if (show) document.documentElement.dataset.splash = 'on'
    return show
  })
  const [time] = useState(clock)

  // Auto-dismiss after the sequence; any click/tap/key skips immediately.
  useEffect(() => {
    if (!visible) return
    markSeen()
    const dismiss = () => setVisible(false)
    const timeout = window.setTimeout(dismiss, reduce ? REDUCED_DURATION_MS : DURATION_MS)
    window.addEventListener('keydown', dismiss)
    window.addEventListener('pointerdown', dismiss)
    return () => {
      window.clearTimeout(timeout)
      window.removeEventListener('keydown', dismiss)
      window.removeEventListener('pointerdown', dismiss)
    }
  }, [visible, reduce])

  // Lock page scroll while the overlay covers the content.
  useEffect(() => {
    if (!visible) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [visible])

  // Screen content steps in after the phone has landed (instant under reduced motion).
  const step = (delay: number): Variants => ({
    hidden: { opacity: 0, y: reduce ? 0 : 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, delay: reduce ? 0 : delay, ease: 'easeOut' } },
  })

  return (
    <AnimatePresence
      onExitComplete={() => {
        delete document.documentElement.dataset.splash
        window.dispatchEvent(new Event(SPLASH_DONE))
      }}
    >
      {visible && (
        <motion.div
          aria-hidden="true"
          className="fixed inset-0 z-[200] flex cursor-pointer items-center justify-center overflow-hidden bg-neutral-100 dark:bg-neutral-950"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
        >
          {/* Warm glow behind the device */}
          <div className="pointer-events-none absolute h-[28rem] w-[28rem] rounded-full bg-gradient-to-br from-copper-500/25 to-sand-500/15 blur-3xl dark:from-copper-500/20 dark:to-sand-500/10" />

          {/* Phone body: rises in, then zooms toward the viewer on exit */}
          <motion.div
            className="relative aspect-[230/470] h-[min(470px,78vh)] rounded-[2.75rem] bg-neutral-900 p-[10px] shadow-2xl shadow-black/40 ring-1 ring-neutral-700/60 dark:bg-neutral-800 dark:ring-neutral-600/50"
            initial={{ opacity: 0, y: reduce ? 0 : 40, scale: reduce ? 1 : 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: reduce ? 1 : 1.12 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Side buttons */}
            <span className="absolute -left-[3px] top-[22%] h-8 w-[3px] rounded-l bg-neutral-700" />
            <span className="absolute -left-[3px] top-[32%] h-12 w-[3px] rounded-l bg-neutral-700" />
            <span className="absolute -right-[3px] top-[28%] h-16 w-[3px] rounded-r bg-neutral-700" />

            {/* Screen */}
            <motion.div
              className="relative flex h-full w-full flex-col overflow-hidden rounded-[2.2rem] bg-gradient-to-b from-neutral-900 via-neutral-950 to-black"
              initial={{ filter: reduce ? 'brightness(1)' : 'brightness(0)' }}
              animate={{ filter: 'brightness(1)' }}
              transition={{ duration: 0.5, delay: reduce ? 0 : 0.35 }}
            >
              {/* Status bar + dynamic island */}
              <div className="relative flex items-center justify-between px-6 pt-3 text-[11px] font-semibold text-white">
                <span className="tabular-nums">{time}</span>
                <span className="absolute left-1/2 top-2.5 h-[22px] w-[78px] -translate-x-1/2 rounded-full bg-black" />
                <span className="flex items-center gap-1">
                  <Signal className="h-3 w-3" />
                  <Wifi className="h-3 w-3" />
                  <BatteryFull className="h-3.5 w-3.5" />
                </span>
              </div>

              {/* Intro content */}
              <motion.div
                className="flex flex-1 flex-col items-center justify-center px-5 text-center"
                initial="hidden"
                animate="visible"
              >
                <motion.span
                  className="relative h-20 w-20 overflow-hidden rounded-[1.4rem] bg-neutral-700 shadow-lg shadow-copper-500/30 ring-2 ring-copper-500/70"
                  variants={{
                    hidden: { opacity: 0, scale: reduce ? 1 : 0.5 },
                    visible: {
                      opacity: 1,
                      scale: 1,
                      transition: reduce
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 260, damping: 16, delay: 0.7 },
                    },
                  }}
                >
                  {/* Digital illustrated portrait of Mostafa */}
                  <img src={asset('images/avatar.webp')} alt="" className="h-full w-full object-cover" draggable={false} />
                  {/* One soft light sweep across the icon after it lands */}
                  {!reduce && (
                    <motion.span
                      className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                      initial={{ x: '0%' }}
                      animate={{ x: '400%' }}
                      transition={{ duration: 0.9, delay: 1.1, ease: 'easeInOut' }}
                    />
                  )}
                </motion.span>

                <motion.p variants={step(1.05)} className="mt-6 text-xs uppercase tracking-[0.25em] text-neutral-400">
                  {t.splash.hello}
                </motion.p>

                {/* Name types in letter by letter */}
                <motion.p
                  className="mt-1.5 text-xl font-bold text-white"
                  aria-label={profile.name}
                  variants={{
                    hidden: {},
                    visible: { transition: { staggerChildren: reduce ? 0 : 0.035, delayChildren: reduce ? 0 : 1.2 } },
                  }}
                >
                  {(lang === 'ar' ? [profile.name] : profile.name.split('')).map((char, i) => (
                    <motion.span
                      key={i}
                      className="inline-block"
                      variants={{
                        hidden: { opacity: 0, y: reduce ? 0 : 8 },
                        visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
                      }}
                    >
                      {char === ' ' ? ' ' : char}
                    </motion.span>
                  ))}
                </motion.p>

                <motion.p variants={step(1.75)} className="text-gradient mt-1 text-sm font-semibold">
                  {t.splash.role}
                </motion.p>

                {/* Launch progress, like an app finishing its first load */}
                <motion.div variants={step(1.95)} className="mt-8 w-full max-w-[150px]">
                  <div className="h-1 overflow-hidden rounded-full bg-neutral-800">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-copper-500 to-sand-400"
                      initial={{ width: reduce ? '100%' : '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 0.75, delay: reduce ? 0 : 2.0, ease: 'easeInOut' }}
                    />
                  </div>
                  <p className="mt-2 font-mono text-[10px] text-neutral-500">{t.splash.launching}</p>
                </motion.div>
              </motion.div>

              {/* Home indicator */}
              <span className="mx-auto mb-2 h-1 w-24 rounded-full bg-white/70" />
            </motion.div>
          </motion.div>

          {/* Skip hint */}
          <motion.p
            className="absolute bottom-6 text-xs text-neutral-500 dark:text-neutral-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduce ? 0 : 0.8 }}
          >
            {t.splash.skip}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
