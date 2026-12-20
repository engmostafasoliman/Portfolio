// ── Skills ───────────────────────────────────────────────────────────────────
// Two views of the same stack:
//   • pubspec.yaml (default) — the stack written as a Flutter pubspec
//     (data/pubspec.ts). Lines that map to projects are focusable; hovering,
//     focusing or tapping one shows "Used in" with the apps that use it, and
//     each app opens in the Projects section. The version line is computed
//     from years.months of experience.
//   • Cards — one card per category from data/skills.ts, as before.
// The editor is always left-to-right; the side panel follows the page language.
import { useMemo, useState } from 'react'
import { AppWindow, FileCode2, Globe, LayoutGrid, MousePointerClick } from 'lucide-react'
import { Section } from './Section'
import { Reveal } from './Reveal'
import { Badge } from './ui/Badge'
import { openProject } from './Projects'
import { useProjects, useSkills } from '@/i18n/content'
import { useLang } from '@/i18n/lang'
import { careerVersion, pubspecLines, type PubspecLine } from '@/data/pubspec'
import { cn } from '@/lib/utils'

/** Colour one YAML line: key, value and trailing comment. */
function YamlLine({ text }: { text: string }) {
  const hash = text.indexOf('#')
  const code = hash >= 0 ? text.slice(0, hash) : text
  const comment = hash >= 0 ? text.slice(hash) : ''
  const m = code.match(/^(\s*)([^:]+)(:)(.*)$/)
  return (
    <>
      {m ? (
        <>
          {m[1]}
          <span className="text-sky-300">{m[2]}</span>
          <span className="text-neutral-500">{m[3]}</span>
          <span className="text-emerald-300">{m[4]}</span>
        </>
      ) : (
        code
      )}
      {comment && <span className="italic text-neutral-500">{comment}</span>}
    </>
  )
}

export default function Skills() {
  const skills = useSkills()
  const projects = useProjects()
  const { t } = useLang()
  const s = t.skills
  const [view, setView] = useState<'yaml' | 'cards'>('yaml')
  const lines = useMemo(() => {
    const { version, years, months } = careerVersion()
    return pubspecLines(version, years, months)
  }, [])
  const firstLive = lines.findIndex((l) => l.uses)
  const [active, setActive] = useState(firstLive)
  const current: PubspecLine | undefined = lines[active]
  const usedBy = projects.filter((p) => current?.uses?.includes(p.id))
  const isLive = (l: PubspecLine) => !!(l.uses || l.web)

  return (
    <Section id="skills" eyebrow={s.eyebrow} title={s.title} subtitle={s.subtitle}>
      {/* View toggle */}
      <div role="tablist" aria-label={s.views} className="mb-5 inline-flex rounded-xl bg-neutral-100 p-1 dark:bg-neutral-800/70">
        {(['yaml', 'cards'] as const).map((v) => {
          const Icon = v === 'yaml' ? FileCode2 : LayoutGrid
          return (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors',
                view === v ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-950 dark:text-white' : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200',
              )}
            >
              <Icon className={cn('h-4 w-4', v === 'yaml' && 'text-copper-600 dark:text-copper-400')} aria-hidden="true" />
              <span className={v === 'yaml' ? 'font-mono' : undefined}>{v === 'yaml' ? s.yaml : s.cards}</span>
            </button>
          )
        })}
      </div>

      {view === 'yaml' ? (
        <Reveal className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          {/* Editor */}
          <div dir="ltr" className="overflow-hidden rounded-2xl bg-[#16130f] text-left shadow-lg ring-1 ring-black/20 dark:ring-white/10">
            <div className="flex items-center gap-2 border-b border-white/10 bg-black/30 px-4 py-2.5">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </span>
              <span className="ms-2 font-mono text-xs text-neutral-400">pubspec.yaml</span>
            </div>
            <div className="max-h-[380px] overflow-auto py-3 sm:max-h-[560px] font-mono text-[12.5px] leading-[1.7] text-neutral-200">
              {lines.map((line, i) => {
                const live = isLive(line)
                const selected = i === active
                const content = (
                  <>
                    <span aria-hidden="true" className="w-10 shrink-0 select-none pe-4 text-right text-neutral-600">{i + 1}</span>
                    <span className="whitespace-pre"><YamlLine text={line.text} /></span>
                  </>
                )
                return live ? (
                  <button
                    key={i}
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                    aria-pressed={selected}
                    className={cn(
                      'flex w-full text-left transition-colors focus-visible:outline-none',
                      selected ? 'bg-copper-500/20 shadow-[inset_3px_0_0_#d18a5c]' : 'hover:bg-white/5',
                    )}
                  >
                    {content}
                  </button>
                ) : (
                  <div key={i} className="flex">{content}</div>
                )
              })}
            </div>
          </div>

          {/* Used in */}
          <div aria-live="polite" className="order-first rounded-2xl border border-neutral-200 bg-white p-5 lg:sticky lg:top-24 lg:order-none dark:border-neutral-800 dark:bg-neutral-900/50">
            <p className="text-xs font-semibold uppercase tracking-widest text-copper-600 rtl:tracking-normal dark:text-copper-400">{s.usedIn}</p>
            <p dir="ltr" className="mt-2 truncate text-left font-mono text-sm font-semibold text-neutral-900 rtl:text-right dark:text-white">
              {current?.text.trim().replace(/#.*/, '').replace(/:\s*$/, '').trim() || current?.text.trim()}
            </p>
            {current?.web ? (
              <p className="mt-3 inline-flex items-start gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                <Globe className="mt-0.5 h-4 w-4 shrink-0 text-copper-500" aria-hidden="true" />
                {s.webUse}
              </p>
            ) : (
              <ul className="mt-3 space-y-1.5">
                {usedBy.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => openProject(p.id)}
                      aria-label={s.openApp(p.title)}
                      className="inline-flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-start text-sm text-neutral-700 transition-colors hover:bg-copper-50 hover:text-copper-700 dark:text-neutral-300 dark:hover:bg-copper-500/10 dark:hover:text-copper-300"
                    >
                      <AppWindow className="h-4 w-4 shrink-0 text-copper-500" aria-hidden="true" />
                      {p.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 inline-flex items-center gap-1.5 border-t border-neutral-200 pt-3 text-xs text-neutral-500 dark:border-neutral-800">
              <MousePointerClick className="h-3.5 w-3.5" aria-hidden="true" /> {s.hint}
            </p>
          </div>
        </Reveal>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((group, i) => (
            <Reveal key={group.category} delay={Math.min(i * 0.05, 0.25)} className="h-full">
              <div className="h-full rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/50">
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-copper-600 dark:text-copper-400">
                  {group.category}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <Badge key={item}>{item}</Badge>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </Section>
  )
}
