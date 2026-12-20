// ── Footer ───────────────────────────────────────────────────────────────────
// A terminal that "builds" the portfolio when it scrolls into view: a
// `flutter build web` run whose output lines are real stats (apps live, sites
// deployed, time in production from data/pubspec.ts). Lines appear one by one;
// the ↻ button replays it. Terminal text stays English and left-to-right on
// both language versions. Below it: social/email icon links + copyright line.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { Github, Linkedin, Mail, RotateCw, type LucideIcon } from 'lucide-react'
import { profile } from '@/data/profile'
import { careerVersion } from '@/data/pubspec'
import { useProfile } from '@/i18n/content'
import { useLang } from '@/i18n/lang'
import { cn } from '@/lib/utils'

type Social = { label: string; href: string; icon: LucideIcon; external: boolean }

const socials: Social[] = [
  { label: 'LinkedIn', href: profile.links.linkedin, icon: Linkedin, external: true },
  { label: 'GitHub', href: profile.links.github, icon: Github, external: true },
  { label: 'Email', href: `mailto:${profile.email}`, icon: Mail, external: false },
]

type LogLine = { text: string; tone?: 'cmd' | 'ok' | 'dim' | 'done'; after: number }

export default function Footer() {
  const year = new Date().getFullYear()
  const { name } = useProfile()
  const { t } = useLang()
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const [shown, setShown] = useState(0)
  const [run, setRun] = useState(0)

  const log = useMemo<LogLine[]>(() => {
    const { years, months } = careerVersion()
    return [
      { text: '$ flutter build web --release', tone: 'cmd', after: 0 },
      { text: 'Compiling lib/main.dart for the Web…', tone: 'dim', after: 700 },
      { text: '✓ 4 apps live on the App Store & Play Store', tone: 'ok', after: 900 },
      { text: '✓ 7 websites deployed for Al Manarah Holding', tone: 'ok', after: 450 },
      { text: `✓ ${years} years, ${months} months in production`, tone: 'ok', after: 450 },
      { text: '✓ Stack: Flutter · Dart · MERN (AI-assisted)', tone: 'ok', after: 450 },
      { text: '✓ Built build/web — made in Abu Dhabi, UAE', tone: 'done', after: 600 },
    ]
  }, [])

  // Reveal the lines one after another once the terminal is on screen.
  useEffect(() => {
    if (!inView) return
    if (reduce) { setShown(log.length); return }
    setShown(0)
    const ids: number[] = []
    let at = 200
    log.forEach((line, i) => {
      at += line.after
      ids.push(window.setTimeout(() => setShown(i + 1), at))
    })
    return () => ids.forEach(window.clearTimeout)
  }, [inView, reduce, log, run])

  const done = shown >= log.length

  return (
    <footer className="border-t border-neutral-200 py-10 dark:border-neutral-800">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 sm:px-6">
        {/* Build log */}
        <div ref={ref} dir="ltr" className="w-full max-w-xl overflow-hidden rounded-xl bg-[#16130f] text-left shadow-lg ring-1 ring-black/20 dark:ring-white/10">
          <div className="flex items-center gap-2 border-b border-white/10 bg-black/30 px-3 py-2">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            </span>
            <span className="ms-1 flex-1 font-mono text-[11px] text-neutral-400">~/portfolio — zsh</span>
            <button
              type="button"
              onClick={() => setRun((r) => r + 1)}
              disabled={!done}
              aria-label={t.footer.replay}
              title={t.footer.replay}
              className="rounded p-1 text-neutral-500 hover:bg-white/10 hover:text-white disabled:opacity-30"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          </div>
          <div role="log" aria-label={t.footer.log} className="min-h-[188px] px-4 py-3 font-mono text-[12px] leading-[1.75]">
            {log.slice(0, shown).map((line, i) => (
              <p
                key={`${run}-${i}`}
                className={cn(
                  'whitespace-pre-wrap',
                  line.tone === 'cmd' && 'text-neutral-100',
                  line.tone === 'dim' && 'text-neutral-500',
                  line.tone === 'ok' && 'text-emerald-300',
                  line.tone === 'done' && 'font-semibold text-copper-300',
                )}
              >
                {line.text}
              </p>
            ))}
            {!done && <span aria-hidden="true" className="inline-block h-3.5 w-2 animate-pulse bg-neutral-300 align-middle" />}
          </div>
        </div>

        <div className="flex gap-3">
          {socials.map(({ label, href, icon: Icon, external }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 text-neutral-600 transition-colors hover:border-copper-400 hover:text-copper-600 dark:border-neutral-800 dark:text-neutral-400 dark:hover:border-copper-500/60 dark:hover:text-white"
            >
              <Icon className="h-4 w-4" />
            </a>
          ))}
        </div>
        <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
          © {year} {name}. {t.footer.built}
        </p>
      </div>
    </footer>
  )
}
