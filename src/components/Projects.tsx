// ── Projects ─────────────────────────────────────────────────────────────────
// The apps shown as a phone home screen. Each project from data/projects.ts is
// an app icon; tapping it "launches" the app inside the phone (zooms out of the
// icon's position) and fills the details panel beside it with the description,
// stack and store links. The dock holds real contact shortcuts. The home
// indicator (or Escape) returns to the home screen.
// Apps with excerpts in data/code.ts get a "Code" tab in the details panel
// ("View as Dart"). Other parts of the page (the ⌘K palette) can open an app
// by dispatching `openProject(id)`. Apps with a write-up in data/caseStudies.ts
// get a "Read the case study" link; a `#code-<id>` hash opens that app's code.
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  BookOpen,
  Car,
  ArrowRight,
  BookOpenText,
  ChevronLeft,
  Code2,
  Dumbbell,
  Github,
  Linkedin,
  Mail,
  MessageCircle,
  PenTool,
  QrCode,
  Sparkles,
  Sprout,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { Section } from './Section'
import { Reveal } from './Reveal'
import { PhoneFrame } from './PhoneFrame'
import { ProjectLinks } from './ProjectLinks'
import { CodeView } from './CodeView'
import { projectCode } from '@/data/code'
import { caseStudyIds } from '@/data/caseStudyIds'
import { caseHref } from '@/lib/caseLinks'
import { Badge } from './ui/Badge'
import { type Project } from '@/data/projects'
import { profile } from '@/data/profile'
import { useProjects } from '@/i18n/content'
import { useLang } from '@/i18n/lang'
import { cn, resolveImage } from '@/lib/utils'

// App icon look per project id (glyph + tile colours). Full class strings so
// Tailwind keeps them.
const ICONS: Record<string, { icon: LucideIcon; tile: string; glyph: string; label: string; labelAr: string }> = {
  'easy-touch-ev': { icon: Zap, tile: 'bg-gradient-to-br from-emerald-400 to-teal-600', glyph: 'text-white', label: 'EV Charger', labelAr: 'شحن EV' },
  tohfiti: { icon: BookOpen, tile: 'bg-gradient-to-br from-emerald-700 to-emerald-950', glyph: 'text-amber-300', label: 'Tuhfa Kids', labelAr: 'تحفة الأطفال' },
  gitmind: { icon: Github, tile: 'bg-gradient-to-br from-neutral-700 to-black', glyph: 'text-sky-300', label: 'GitMind', labelAr: 'GitMind' },
  whiteboard: { icon: PenTool, tile: 'bg-gradient-to-br from-white to-neutral-200', glyph: 'text-neutral-900', label: 'WhiteBoard', labelAr: 'السبّورة' },
  'innvii-rent': { icon: Car, tile: 'bg-gradient-to-br from-yellow-300 to-amber-500', glyph: 'text-neutral-900', label: 'Innvii', labelAr: 'Innvii' },
  'ai-fitness-nutrition': { icon: Dumbbell, tile: 'bg-gradient-to-br from-fuchsia-500 to-violet-700', glyph: 'text-white', label: 'Fitness AI', labelAr: 'اللياقة' },
  'smart-greenhouse': { icon: Sprout, tile: 'bg-gradient-to-br from-lime-400 to-green-700', glyph: 'text-white', label: 'Greenhouse', labelAr: 'البيت المحمي' },
  'quarak-qr': { icon: QrCode, tile: 'bg-gradient-to-br from-neutral-800 to-neutral-950', glyph: 'text-white', label: 'Quarak QR', labelAr: 'Quarak QR' },
}
const FALLBACK = { icon: Sparkles, tile: 'bg-gradient-to-br from-copper-500 to-sand-600', glyph: 'text-white', label: '', labelAr: '' }
const iconFor = (p: Project) => ICONS[p.id] ?? { ...FALLBACK, label: p.title, labelAr: p.title }

const COLS = 4

const OPEN_EVENT = 'portfolio:open-project'
/** Open an app by id from anywhere on the page (scrolls to the Projects section). */
export function openProject(id: string, view: 'overview' | 'code' = 'overview') {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: { id, view } }))
  document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })
}

export function AppIcon({ project, size = 'md' }: { project: Project; size?: 'md' | 'lg' }) {
  const { icon: Icon, tile, glyph } = iconFor(project)
  return (
    <span
      className={cn(
        'flex items-center justify-center shadow-md ring-1 ring-black/10',
        size === 'md' ? 'h-[52px] w-[52px] rounded-[14px]' : 'h-20 w-20 rounded-[22px]',
        tile,
      )}
    >
      <Icon className={cn(size === 'md' ? 'h-6 w-6' : 'h-9 w-9', glyph)} strokeWidth={2.2} />
    </span>
  )
}

export default function Projects() {
  const reduce = useReducedMotion()
  const projects = useProjects()
  const { t, lang, dir } = useLang()
  const [selected, setSelected] = useState(0)
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<'overview' | 'code'>('overview')
  const project = projects[selected]
  const code = projectCode[project.id]
  const showCode = view === 'code' && !!code
  const image = resolveImage(project.image)

  // Escape closes the open app, like swiping home.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const launch = (i: number, nextView: 'overview' | 'code' = 'overview') => {
    setSelected(i)
    setOpen(true)
    setView(nextView)
  }

  // openProject(id) from elsewhere on the page.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const { id, view: v } = (e as CustomEvent<{ id: string; view: 'overview' | 'code' }>).detail
      const i = projects.findIndex((p) => p.id === id)
      if (i >= 0) launch(i, v)
    }
    window.addEventListener(OPEN_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_EVENT, onOpen)
  }, [projects])

  // `#code-<id>` (linked from a case study) opens that app on its Code tab.
  useEffect(() => {
    const m = window.location.hash.match(/^#code-(.+)$/)
    if (m) openProject(m[1], 'code')
  }, [])

  // The app window grows out of its icon's spot on the grid (mirrored in RTL).
  const col = dir === 'rtl' ? COLS - 1 - (selected % COLS) : selected % COLS
  const row = Math.floor(selected / COLS)
  const origin = `${((col + 0.5) / COLS) * 100}% ${30 + row * 12}%`

  const dock = [
    { label: t.projects.dock.whatsapp, href: `https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`, icon: MessageCircle, tile: 'bg-gradient-to-br from-emerald-400 to-green-600' },
    { label: t.projects.dock.email, href: `mailto:${profile.email}`, icon: Mail, tile: 'bg-gradient-to-br from-sky-400 to-blue-600' },
    { label: t.projects.dock.github, href: profile.links.github, icon: Github, tile: 'bg-gradient-to-br from-neutral-700 to-black' },
    { label: t.projects.dock.linkedin, href: profile.links.linkedin, icon: Linkedin, tile: 'bg-gradient-to-br from-sky-600 to-blue-800' },
  ]

  return (
    <Section
      id="projects"
      eyebrow={t.projects.eyebrow}
      title={t.projects.title}
      subtitle={t.projects.subtitle}
    >
      <Reveal className="grid items-start gap-10 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-14">
        {/* ── Phone ── */}
        <PhoneFrame
          onHome={() => setOpen(false)}
          homeLabel={t.projects.closeApp}
          className="lg:sticky lg:top-24"
          screenClassName="bg-neutral-900"
        >
          {/* Wallpaper */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(120%_70%_at_20%_10%,rgba(209,138,92,.55),transparent_60%),radial-gradient(90%_60%_at_90%_80%,rgba(185,133,56,.4),transparent_60%),linear-gradient(180deg,#2a2522,#111)]"
          />

          {/* Home screen */}
          <div className="relative z-10 flex h-full flex-col px-4 pb-4 pt-12">
            {/* Widget */}
            <div className="mb-5 rounded-[22px] bg-white/10 p-3.5 text-white ring-1 ring-white/10 backdrop-blur-md">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/60">{t.projects.widgetKicker}</p>
              <p className="mt-1 text-[15px] font-semibold leading-snug">
                {t.projects.widgetTitle(projects.length)}
              </p>
              <p className="text-[11px] text-white/70">{t.projects.widgetHint}</p>
            </div>

            {/* App grid */}
            <ul className="grid grid-cols-4 gap-x-2 gap-y-4" aria-label={t.projects.apps}>
              {projects.map((p, i) => (
                <li key={p.id} className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => launch(i)}
                    aria-pressed={selected === i && open}
                    aria-label={t.projects.open(p.title)}
                    className="group flex flex-col items-center gap-1 rounded-xl p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper-400"
                  >
                    <span className="transition-transform duration-150 group-hover:scale-105 group-active:scale-95">
                      <AppIcon project={p} />
                    </span>
                    <span className="max-w-[64px] truncate text-[10px] font-medium text-white/90">{lang === 'ar' ? iconFor(p).labelAr : iconFor(p).label}</span>
                  </button>
                </li>
              ))}
            </ul>

            {/* Dock with real contact shortcuts */}
            <div className="mt-auto rounded-[26px] bg-white/10 p-2.5 ring-1 ring-white/10 backdrop-blur-md">
              <ul className="grid grid-cols-4 gap-2" aria-label={t.projects.shortcuts}>
                {dock.map(({ label, href, icon: Icon, tile }) => (
                  <li key={label} className="flex justify-center">
                    <a
                      href={href}
                      target={href.startsWith('mailto:') ? undefined : '_blank'}
                      rel="noreferrer"
                      aria-label={label}
                      title={label}
                      className={cn('flex h-[50px] w-[50px] items-center justify-center rounded-[14px] text-white shadow-md transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper-400', tile)}
                    >
                      <Icon className="h-6 w-6" strokeWidth={2.2} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Open app */}
          <AnimatePresence>
            {open && (
              <motion.div
                key={project.id}
                className="absolute inset-0 z-20 flex flex-col bg-neutral-950 text-white"
                style={{ transformOrigin: origin }}
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.15, borderRadius: 40 }}
                animate={{ opacity: 1, scale: 1, borderRadius: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.15, borderRadius: 40 }}
                transition={{ duration: reduce ? 0.15 : 0.38, ease: [0.22, 1, 0.36, 1] }}
                role="dialog"
                aria-label={t.projects.appDialog(project.title)}
              >
                {/* App bar */}
                <div className="flex items-center gap-2 px-4 pb-3 pt-12">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="-ms-1 inline-flex items-center rounded-lg p-1 text-white/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper-400"
                    aria-label={t.projects.back}
                  >
                    <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
                  </button>
                  <span className="truncate text-sm font-semibold">{project.title}</span>
                </div>

                {/* App "launch screen": icon, name, preview */}
                <div className="flex flex-1 flex-col items-center gap-4 overflow-y-auto px-4 pb-10">
                  <AppIcon project={project} size="lg" />
                  <p className="text-center text-base font-bold leading-tight">{project.title}</p>
                  <div className="flex flex-wrap justify-center gap-1">
                    {project.tech.slice(0, 3).map((t) => (
                      <span key={t} className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white/80">
                        {t}
                      </span>
                    ))}
                  </div>
                  {image && (
                    <img
                      src={image}
                      alt={t.projects.preview(project.title)}
                      className="w-full rounded-2xl object-cover shadow-lg ring-1 ring-white/10"
                      loading="lazy"
                    />
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </PhoneFrame>

        {/* ── Details panel ── */}
        <div className="min-w-0">
          <div aria-live="polite" className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/50 sm:p-8">
            <div className="flex items-center gap-4">
              <AppIcon project={project} />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-widest text-copper-600 dark:text-copper-400">
                  {t.projects.counter(selected + 1, projects.length)}
                </p>
                <h3 className="truncate text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">{project.title}</h3>
              </div>
            </div>

            {/* Overview / Code ("View as Dart") — only for apps with excerpts */}
            {code && (
              <div role="tablist" aria-label={t.code.tabs} className="mt-5 inline-flex rounded-xl bg-neutral-100 p-1 dark:bg-neutral-800/70">
                {(['overview', 'code'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="tab"
                    aria-selected={view === v}
                    onClick={() => setView(v)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors',
                      view === v
                        ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-950 dark:text-white'
                        : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200',
                    )}
                  >
                    {v === 'code' && <Code2 className="h-4 w-4 text-copper-600 dark:text-copper-400" aria-hidden="true" />}
                    {v === 'code' ? t.code.tab : t.code.overview}
                  </button>
                ))}
              </div>
            )}

            {showCode ? (
              <div className="mt-5">
                <CodeView key={project.id} code={code} />
                <p className="mt-3 text-xs text-neutral-500">{t.code.excerpt}</p>
              </div>
            ) : (
              <>
                <p className="mt-5 max-w-prose leading-relaxed text-neutral-600 dark:text-neutral-400">{project.description}</p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {project.tech.map((t) => (
                    <Badge key={t}>{t}</Badge>
                  ))}
                </div>
              </>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-5 dark:border-neutral-800">
              <ProjectLinks project={project} />
              {caseStudyIds.includes(project.id) && (
                <a
                  href={caseHref(project.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-copper-600 px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-copper-700"
                >
                  <BookOpenText className="h-4 w-4" aria-hidden="true" />
                  {t.caseStudy.read}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          {/* Quick switcher, also the keyboard/screen-reader-friendly path */}
          <ul className="mt-5 flex flex-wrap gap-2" aria-label={t.projects.switchApp}>
            {projects.map((p, i) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => launch(i)}
                  aria-current={selected === i ? 'true' : undefined}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors',
                    selected === i
                      ? 'border-copper-400 bg-copper-50 text-copper-700 dark:border-copper-500/50 dark:bg-copper-500/10 dark:text-copper-300'
                      : 'border-neutral-200 text-neutral-600 hover:border-copper-300 hover:text-copper-700 dark:border-neutral-800 dark:text-neutral-400 dark:hover:border-copper-500/40 dark:hover:text-copper-300',
                  )}
                >
                  {p.title}
                  {projectCode[p.id] && (
                    <span title={t.code.hasCode}>
                      <Code2 className="h-3.5 w-3.5 text-copper-600 dark:text-copper-400" aria-hidden="true" />
                      <span className="sr-only">({t.code.hasCode})</span>
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </Section>
  )
}
