// ── Command palette (⌘K) ────────────────────────────────────────────────────
// Ctrl/⌘+K or "/" opens a search box that jumps anywhere: sections, apps
// (overview or straight to their code), and actions (CV, WhatsApp, email,
// language, theme, the 60-second summary). Arrow keys move, Enter runs,
// Escape closes. The navbar search button opens it on touch devices.
// Matching is plain substring over the label plus English keywords, so
// "ocpp", "cv" or "whatsapp" work in both languages.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  AppWindow,
  BookOpenText,
  Code2,
  Copy,
  CornerDownLeft,
  Download,
  Github,
  Hash,
  Languages,
  Linkedin,
  Mail,
  MessageCircle,
  Search,
  SunMoon,
  Timer,
  type LucideIcon,
} from 'lucide-react'
import { useProfile, useProjects } from '@/i18n/content'
import { useLang } from '@/i18n/lang'
import { useTheme } from '@/lib/theme'
import { asset, cn } from '@/lib/utils'
import { projectCode } from '@/data/code'
import { caseStudyIds } from '@/data/caseStudyIds'
import { caseHref } from '@/lib/caseLinks'
import { openProject } from './Projects'
import { OPEN_PALETTE, openSummary } from '@/lib/overlays'


type Group = 'sections' | 'apps' | 'actions'
type Command = { id: string; group: Group; label: string; keywords: string; icon: LucideIcon; hint?: string; run: () => void }

const openExternal = (href: string) => window.open(href, '_blank', 'noopener,noreferrer')

export function CommandPalette() {
  const reduce = useReducedMotion()
  const { t, toggleLang } = useLang()
  const { toggleTheme } = useTheme()
  const profile = useProfile()
  const projects = useProjects()
  const p = t.palette
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [toast, setToast] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)

  const show = () => {
    returnFocus.current = document.activeElement as HTMLElement | null
    setQuery('')
    setActive(0)
    setOpen(true)
  }
  const close = () => setOpen(false)

  // Global shortcuts + openPalette() events.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName) || (e.target as HTMLElement)?.isContentEditable
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => {
          if (!o) { returnFocus.current = document.activeElement as HTMLElement | null; setQuery(''); setActive(0) }
          return !o
        })
      } else if (e.key === '/' && !typing && !open) {
        e.preventDefault()
        show()
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_PALETTE, show)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(OPEN_PALETTE, show)
    }
  })

  useEffect(() => {
    if (open) {
      inputRef.current?.focus()
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = ''
        returnFocus.current?.focus?.()
      }
    }
  }, [open])

  const commands = useMemo<Command[]>(() => {
    const go = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    const sections: Command[] = [
      { id: 'about', label: t.nav.about, keywords: 'about bio me', icon: Hash, run: go('about') },
      { id: 'projects', label: t.nav.projects, keywords: 'projects apps mobile flutter', icon: Hash, run: go('projects') },
      { id: 'demo', label: t.demo.title, keywords: 'demo ocpp ev charging simulator', icon: Hash, run: go('demo') },
      { id: 'whiteboard', label: t.board.title, keywords: 'whiteboard draw shape demo', icon: Hash, run: go('whiteboard') },
      { id: 'web', label: t.nav.web, keywords: 'web websites next.js sites', icon: Hash, run: go('web') },
      { id: 'experience', label: t.nav.experience, keywords: 'experience work jobs history', icon: Hash, run: go('experience') },
      { id: 'skills', label: t.nav.skills, keywords: 'skills stack tech tools', icon: Hash, run: go('skills') },
      { id: 'contact', label: t.nav.contact, keywords: 'contact hire', icon: Hash, run: go('contact') },
    ].map((c) => ({ ...c, group: 'sections' as const }))

    const apps: Command[] = projects.flatMap((proj) => {
      const base = { group: 'apps' as const, keywords: `${proj.id} ${proj.tech.join(' ')}`.toLowerCase() }
      const items: Command[] = [{ ...base, id: `app-${proj.id}`, label: proj.title, icon: AppWindow, run: () => openProject(proj.id) }]
      if (caseStudyIds.includes(proj.id)) {
        items.push({ ...base, id: `case-${proj.id}`, label: t.caseStudy.palette(proj.title), keywords: `${base.keywords} case study architecture`, icon: BookOpenText, run: () => { window.location.href = caseHref(proj.id) } })
      }
      if (projectCode[proj.id]) {
        items.push({ ...base, id: `code-${proj.id}`, label: `${proj.title} — ${t.code.tab}`, keywords: `${base.keywords} code dart source`, icon: Code2, run: () => openProject(proj.id, 'code') })
      }
      return items
    })

    const whatsapp = `https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`
    const actions: Command[] = [
      { id: 'summary', label: p.summary, keywords: 'summary recruiter 60 seconds quick overview', icon: Timer, run: openSummary },
      {
        id: 'cv', label: p.cv, keywords: 'cv resume pdf download', icon: Download,
        run: () => { const a = document.createElement('a'); a.href = asset(profile.cv); a.download = ''; a.click() },
      },
      { id: 'whatsapp', label: p.whatsapp, keywords: 'whatsapp phone call chat message', icon: MessageCircle, hint: profile.whatsapp, run: () => openExternal(whatsapp) },
      { id: 'email', label: p.email, keywords: 'email mail', icon: Mail, hint: profile.email, run: () => { window.location.href = `mailto:${profile.email}` } },
      {
        id: 'copy-email', label: p.copyEmail, keywords: 'copy email clipboard', icon: Copy,
        run: () => { navigator.clipboard?.writeText(profile.email).then(() => { setToast(p.copied); window.setTimeout(() => setToast(null), 1800) }, () => {}) },
      },
      { id: 'linkedin', label: p.linkedin, keywords: 'linkedin profile', icon: Linkedin, run: () => openExternal(profile.links.linkedin) },
      { id: 'github', label: p.github, keywords: 'github code repos', icon: Github, run: () => openExternal(profile.links.github) },
      { id: 'lang', label: p.lang, keywords: 'language arabic english عربي rtl', icon: Languages, run: toggleLang },
      { id: 'theme', label: p.theme, keywords: 'theme dark light mode', icon: SunMoon, run: toggleTheme },
    ].map((c) => ({ ...c, group: 'actions' as const }))

    return [...sections, ...apps, ...actions]
  }, [t, p, projects, profile, toggleLang, toggleTheme])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands.filter((c) => c.group !== 'apps' || !/^(code|case)-/.test(c.id))
    return commands
      .map((c) => {
        const label = c.label.toLowerCase()
        const score = label.startsWith(q) ? 0 : label.includes(q) ? 1 : c.keywords.includes(q) ? 2 : -1
        return { c, score }
      })
      .filter((x) => x.score >= 0)
      .sort((a, b) => a.score - b.score)
      .map((x) => x.c)
  }, [commands, query])

  // Keep the highlighted row in range and in view.
  useEffect(() => setActive(0), [query])
  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const runCommand = (c: Command) => {
    close()
    // Let the dialog unmount (and scroll unlock) before navigating.
    window.setTimeout(c.run, 60)
  }

  const onInputKey = (e: ReactKeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, results.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter' && results[active]) { e.preventDefault(); runCommand(results[active]) }
    else if (e.key === 'Escape') { e.preventDefault(); close() }
  }

  // Group results while keeping one flat index for keyboard movement.
  let index = -1
  const grouped = (['sections', 'apps', 'actions'] as Group[])
    .map((g) => ({ g, items: results.filter((c) => c.group === g) }))
    .filter((x) => x.items.length)

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-start justify-center bg-neutral-950/50 px-4 pt-[12vh] backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onMouseDown={(e) => e.target === e.currentTarget && close()}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={p.open}
              className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-neutral-200 dark:bg-neutral-900 dark:ring-neutral-800"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
            >
              <div className="flex items-center gap-3 border-b border-neutral-200 px-4 dark:border-neutral-800">
                <Search className="h-5 w-5 shrink-0 text-neutral-400" aria-hidden="true" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={onInputKey}
                  placeholder={p.placeholder}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="palette-list"
                  aria-activedescendant={results[active] ? `cmd-${results[active].id}` : undefined}
                  className="h-14 w-full bg-transparent text-base text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 dark:text-white"
                />
                <kbd className="hidden shrink-0 rounded-md border border-neutral-200 px-1.5 py-0.5 font-mono text-[11px] text-neutral-500 sm:inline dark:border-neutral-700">esc</kbd>
              </div>

              <ul id="palette-list" ref={listRef} role="listbox" aria-label={p.open} className="max-h-[50vh] overflow-y-auto p-2">
                {grouped.length === 0 && <li className="px-3 py-8 text-center text-sm text-neutral-500">{p.empty}</li>}
                {grouped.map(({ g, items }) => (
                  <li key={g} role="presentation">
                    <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-widest text-neutral-400 rtl:tracking-normal">{p.groups[g]}</p>
                    <ul role="presentation">
                      {items.map((c) => {
                        index += 1
                        const i = index
                        const isActive = i === active
                        const Icon = c.icon
                        return (
                          <li
                            key={c.id}
                            id={`cmd-${c.id}`}
                            role="option"
                            aria-selected={isActive}
                            data-active={isActive}
                            onMouseMove={() => setActive(i)}
                            onClick={() => runCommand(c)}
                            className={cn(
                              'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm',
                              isActive ? 'bg-copper-50 text-copper-800 dark:bg-copper-500/15 dark:text-copper-200' : 'text-neutral-700 dark:text-neutral-300',
                            )}
                          >
                            <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-copper-600 dark:text-copper-300' : 'text-neutral-400')} aria-hidden="true" />
                            <span className="min-w-0 flex-1 truncate">{c.label}</span>
                            {c.hint && <span className="hidden shrink-0 truncate text-xs text-neutral-400 sm:inline" dir="ltr">{c.hint}</span>}
                            {isActive && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 opacity-60 rtl:-scale-x-100" aria-hidden="true" />}
                          </li>
                        )
                      })}
                    </ul>
                  </li>
                ))}
              </ul>

              <div className="hidden items-center gap-4 border-t border-neutral-200 px-4 py-2 text-[11px] text-neutral-500 sm:flex dark:border-neutral-800">
                <Hint k="↑↓">{p.navigate}</Hint>
                <Hint k="↵">{p.select}</Hint>
                <Hint k="esc">{p.close}</Hint>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Small confirmation (e.g. "Email copied") */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <span className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow-lg dark:bg-white dark:text-neutral-900">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function Hint({ k, children }: { k: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <kbd className="rounded border border-neutral-200 px-1 font-mono dark:border-neutral-700">{k}</kbd>
      {children}
    </span>
  )
}
