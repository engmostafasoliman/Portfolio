// ── Recruiter summary ("60-second view") ────────────────────────────────────
// A one-screen overlay for someone with a minute: who, what, live apps with
// store links, core stack, experience at a glance, and the contact buttons.
// Opened by the Hero button or the ⌘K palette via openSummary(); also by
// visiting with #summary in the URL. Escape, the close button or the
// backdrop closes it. All content comes from the data files (no duplicates).
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Download, Linkedin, Mail, MapPin, MessageCircle, Smartphone, Timer, X } from 'lucide-react'
import { useExperience, useProfile, useProjects } from '@/i18n/content'
import { useLang } from '@/i18n/lang'
import { asset, cn } from '@/lib/utils'

const OPEN_EVENT = 'portfolio:open-summary'
export const openSummary = () => window.dispatchEvent(new Event(OPEN_EVENT))

// The stack a hiring manager scans for, in order (all appear in data/skills.ts).
const CORE_STACK = ['Flutter', 'Dart', 'Clean Architecture', 'Bloc / Cubit', 'Riverpod', 'bloc_test', 'Mockito', 'WebSocket', 'OCPP 1.6J', 'Dio', 'Hive', 'Firebase', 'CI/CD', 'MERN (AI-assisted)', 'TypeScript', 'Next.js 15']

export function RecruiterSummary() {
  const reduce = useReducedMotion()
  const { t } = useLang()
  const r = t.recruiter
  const profile = useProfile()
  const projects = useProjects()
  const experience = useExperience()
  const [open, setOpen] = useState(() => window.location.hash === '#summary')
  const closeRef = useRef<HTMLButtonElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const onOpen = () => {
      returnFocus.current = document.activeElement as HTMLElement | null
      setOpen(true)
    }
    window.addEventListener(OPEN_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_EVENT, onOpen)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      returnFocus.current?.focus?.()
    }
  }, [open])

  const live = projects.filter((p) => p.links?.appStore || p.links?.playStore)
  const whatsapp = `https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-neutral-950/60 p-4 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="summary-title"
            className="relative w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-neutral-200 sm:p-8 dark:bg-neutral-900 dark:ring-neutral-800"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label={r.close}
              className="absolute end-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Who */}
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-copper-600 rtl:tracking-normal dark:text-copper-400">
              <Timer className="h-3.5 w-3.5" aria-hidden="true" /> {r.title}
            </p>
            <div className="mt-4 flex items-center gap-4">
              <img src={asset('images/avatar.jpg')} alt="" width={64} height={64} className="h-16 w-16 rounded-2xl object-cover ring-2 ring-copper-500/60" />
              <div className="min-w-0">
                <h2 id="summary-title" className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">{profile.name}</h2>
                <p className="font-medium text-neutral-700 dark:text-neutral-300">{profile.role}</p>
                <p className="mt-0.5 inline-flex flex-wrap items-center gap-x-2 text-sm text-neutral-500">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden="true" />{profile.location}</span>
                  <span aria-hidden="true">·</span>
                  <span>{profile.relocation}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{r.availability}</span>
                </p>
              </div>
            </div>

            {/* Current scope */}
            <p className="mt-5 rounded-2xl border border-copper-200 bg-copper-50/60 px-4 py-3 text-sm font-medium text-neutral-800 dark:border-copper-500/30 dark:bg-copper-500/10 dark:text-neutral-200">{r.now}</p>

            {/* Numbers */}
            <dl className="mt-6 grid grid-cols-3 gap-3">
              {r.stats.map((s) => (
                <div key={s.label} className="rounded-2xl bg-copper-50 px-3 py-3 text-center dark:bg-copper-500/10">
                  <dt className="sr-only">{s.label}</dt>
                  <dd>
                    <span className="block text-2xl font-extrabold text-copper-700 dark:text-copper-300" dir="ltr">{s.value}</span>
                    <span className="block text-xs text-neutral-600 dark:text-neutral-400">{s.label}</span>
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {/* Live apps */}
              <section>
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">{r.apps}</h3>
                <ul className="mt-2 space-y-1.5">
                  {live.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                      <span className="inline-flex min-w-0 items-center gap-2 text-neutral-700 dark:text-neutral-300">
                        <Smartphone className="h-3.5 w-3.5 shrink-0 text-copper-500" aria-hidden="true" />
                        <span className="truncate" dir="auto">{p.title}</span>
                      </span>
                      <span className="flex shrink-0 gap-1">
                        {p.links?.appStore && <StoreLink href={p.links.appStore} label={t.links.appStore} />}
                        {p.links?.playStore && <StoreLink href={p.links.playStore} label={t.links.playStore} />}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Experience */}
              <section>
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">{r.experience}</h3>
                <ul className="mt-2 space-y-2.5">
                  {experience.map((e) => (
                    <li key={e.company + e.period} className="border-s-2 border-copper-300 ps-3 dark:border-copper-600/60">
                      <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">{e.role}</p>
                      <p className="text-xs text-neutral-500">{e.company} · {e.period}</p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Stack */}
            <section className="mt-6">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">{r.stack}</h3>
              <ul className="mt-2 flex flex-wrap gap-1.5" dir="ltr">
                {CORE_STACK.map((s) => (
                  <li key={s} className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">{s}</li>
                ))}
              </ul>
            </section>

            {/* Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-neutral-200 pt-5 dark:border-neutral-800">
              <a href={asset(profile.cv)} download className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-br from-copper-600 to-sand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:from-copper-700 hover:to-sand-700">
                <Download className="h-4 w-4" aria-hidden="true" /> {t.hero.downloadCv}
              </a>
              <ActionLink href={whatsapp} icon={MessageCircle} label={t.hero.whatsapp} className="text-emerald-700 dark:text-emerald-400" />
              <ActionLink href={`mailto:${profile.email}`} icon={Mail} label={t.projects.dock.email} />
              <ActionLink href={profile.links.linkedin} icon={Linkedin} label="LinkedIn" />
              <button type="button" onClick={() => setOpen(false)} className="ms-auto text-sm font-medium text-neutral-500 underline-offset-4 hover:text-neutral-900 hover:underline dark:hover:text-white">
                {r.full}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function StoreLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600 hover:bg-copper-100 hover:text-copper-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-copper-500/20 dark:hover:text-copper-300">
      {label}
      <ArrowUpRight className="h-3 w-3 opacity-60 rtl:-scale-x-100" aria-hidden="true" />
    </a>
  )
}

function ActionLink({ href, icon: Icon, label, className }: { href: string; icon: typeof Mail; label: string; className?: string }) {
  const external = !href.startsWith('mailto:')
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className={cn('inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 hover:border-copper-300 dark:border-neutral-700 dark:text-neutral-200', className)}
    >
      <Icon className="h-4 w-4" aria-hidden="true" /> {label}
    </a>
  )
}
