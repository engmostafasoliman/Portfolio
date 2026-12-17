// ── Projects ─────────────────────────────────────────────────────────────────
// The apps shown as a phone home screen. Each project from data/projects.ts is
// an app icon; tapping it "launches" the app inside the phone (zooms out of the
// icon's position) and fills the details panel beside it with the description,
// stack and store links. The dock holds real contact shortcuts. The home
// indicator (or Escape) returns to the home screen.
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  BookOpen,
  Car,
  ChevronLeft,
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
import { Badge } from './ui/Badge'
import { projects, type Project } from '@/data/projects'
import { profile } from '@/data/profile'
import { cn, resolveImage } from '@/lib/utils'

// App icon look per project id (glyph + tile colours). Full class strings so
// Tailwind keeps them.
const ICONS: Record<string, { icon: LucideIcon; tile: string; glyph: string; label: string }> = {
  'easy-touch-ev': { icon: Zap, tile: 'bg-gradient-to-br from-emerald-400 to-teal-600', glyph: 'text-white', label: 'EV Charger' },
  tohfiti: { icon: BookOpen, tile: 'bg-gradient-to-br from-emerald-700 to-emerald-950', glyph: 'text-amber-300', label: 'Tuhfa Kids' },
  gitmind: { icon: Github, tile: 'bg-gradient-to-br from-neutral-700 to-black', glyph: 'text-sky-300', label: 'GitMind' },
  whiteboard: { icon: PenTool, tile: 'bg-gradient-to-br from-white to-neutral-200', glyph: 'text-neutral-900', label: 'WhiteBoard' },
  'innvii-rent': { icon: Car, tile: 'bg-gradient-to-br from-yellow-300 to-amber-500', glyph: 'text-neutral-900', label: 'Innvii' },
  'ai-fitness-nutrition': { icon: Dumbbell, tile: 'bg-gradient-to-br from-fuchsia-500 to-violet-700', glyph: 'text-white', label: 'Fitness AI' },
  'smart-greenhouse': { icon: Sprout, tile: 'bg-gradient-to-br from-lime-400 to-green-700', glyph: 'text-white', label: 'Greenhouse' },
  'quarak-qr': { icon: QrCode, tile: 'bg-gradient-to-br from-neutral-800 to-neutral-950', glyph: 'text-white', label: 'Quarak QR' },
}
const FALLBACK = { icon: Sparkles, tile: 'bg-gradient-to-br from-copper-500 to-sand-600', glyph: 'text-white', label: '' }
const iconFor = (p: Project) => ICONS[p.id] ?? { ...FALLBACK, label: p.title }

const COLS = 4

function AppIcon({ project, size = 'md' }: { project: Project; size?: 'md' | 'lg' }) {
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
  const [selected, setSelected] = useState(0)
  const [open, setOpen] = useState(false)
  const project = projects[selected]
  const image = resolveImage(project.image)

  // Escape closes the open app, like swiping home.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const launch = (i: number) => {
    setSelected(i)
    setOpen(true)
  }

  // The app window grows out of its icon's spot on the grid.
  const col = selected % COLS
  const row = Math.floor(selected / COLS)
  const origin = `${((col + 0.5) / COLS) * 100}% ${30 + row * 12}%`

  const dock = [
    { label: 'WhatsApp', href: `https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`, icon: MessageCircle, tile: 'bg-gradient-to-br from-emerald-400 to-green-600' },
    { label: 'Email', href: `mailto:${profile.email}`, icon: Mail, tile: 'bg-gradient-to-br from-sky-400 to-blue-600' },
    { label: 'GitHub', href: profile.links.github, icon: Github, tile: 'bg-gradient-to-br from-neutral-700 to-black' },
    { label: 'LinkedIn', href: profile.links.linkedin, icon: Linkedin, tile: 'bg-gradient-to-br from-sky-600 to-blue-800' },
  ]

  return (
    <Section
      id="projects"
      eyebrow="Projects"
      title="Mobile apps I've shipped"
      subtitle="Tap an app to open it. Each one is a production Flutter app built with Clean Architecture, real-time integrations, and tested business logic."
    >
      <Reveal className="grid items-start gap-10 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-14">
        {/* ── Phone ── */}
        <PhoneFrame
          onHome={() => setOpen(false)}
          homeLabel="Close app and go to home screen"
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
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/60">Abu Dhabi · Flutter</p>
              <p className="mt-1 text-[15px] font-semibold leading-snug">
                {projects.length} apps on this phone
              </p>
              <p className="text-[11px] text-white/70">Tap one to open it</p>
            </div>

            {/* App grid */}
            <ul className="grid grid-cols-4 gap-x-2 gap-y-4" aria-label="Apps">
              {projects.map((p, i) => (
                <li key={p.id} className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => launch(i)}
                    aria-pressed={selected === i && open}
                    aria-label={`Open ${p.title}`}
                    className="group flex flex-col items-center gap-1 rounded-xl p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper-400"
                  >
                    <span className="transition-transform duration-150 group-hover:scale-105 group-active:scale-95">
                      <AppIcon project={p} />
                    </span>
                    <span className="max-w-[64px] truncate text-[10px] font-medium text-white/90">{iconFor(p).label}</span>
                  </button>
                </li>
              ))}
            </ul>

            {/* Dock with real contact shortcuts */}
            <div className="mt-auto rounded-[26px] bg-white/10 p-2.5 ring-1 ring-white/10 backdrop-blur-md">
              <ul className="grid grid-cols-4 gap-2" aria-label="Contact shortcuts">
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
                aria-label={`${project.title} app`}
              >
                {/* App bar */}
                <div className="flex items-center gap-2 px-4 pb-3 pt-12">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="-ml-1 inline-flex items-center rounded-lg p-1 text-white/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-copper-400"
                    aria-label="Back to home screen"
                  >
                    <ChevronLeft className="h-5 w-5" />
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
                      alt={`${project.title} preview`}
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
                  App {selected + 1} of {projects.length}
                </p>
                <h3 className="truncate text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">{project.title}</h3>
              </div>
            </div>
            <p className="mt-5 max-w-prose leading-relaxed text-neutral-600 dark:text-neutral-400">{project.description}</p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {project.tech.map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
            </div>
            <div className="mt-6 border-t border-neutral-200 pt-5 dark:border-neutral-800">
              <ProjectLinks project={project} />
            </div>
          </div>

          {/* Quick switcher, also the keyboard/screen-reader-friendly path */}
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Switch app">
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
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </Section>
  )
}
