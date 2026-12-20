// ── CaseStudy ────────────────────────────────────────────────────────────────
// The long-form page for one app, shown instead of the home sections when the
// URL has `?case=<project id>` (see App.tsx; content in data/caseStudies.ts).
// Sections: hero (facts, store links, preview) → the problem → what I built →
// architecture (layer diagram + optional state flow) → key decisions →
// testing → outcome, then a link to the next case study. Text follows the
// page language; code names in the diagram stay English.
import { useEffect } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, Code2, PlayCircle } from 'lucide-react'
import { caseStudies, findCaseStudy } from '@/data/caseStudies'
import { useProfile, useProjects } from '@/i18n/content'
import { useLang } from '@/i18n/lang'
import { caseHref, homeHref } from '@/lib/caseLinks'
import { asset, cn, resolveImage } from '@/lib/utils'
import { AppIcon } from './Projects'
import { ProjectLinks } from './ProjectLinks'
import { LangToggle } from './LangToggle'
import { ThemeToggle } from './ThemeToggle'
import { Reveal } from './Reveal'

function Heading({ n, children }: { n: number; children: string }) {
  return (
    <h2 className="flex items-baseline gap-3 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl dark:text-white">
      <span className="font-mono text-sm font-semibold text-copper-600 dark:text-copper-400">{String(n).padStart(2, '0')}</span>
      {children}
    </h2>
  )
}

export default function CaseStudy({ id }: { id: string }) {
  const data = findCaseStudy(id)!
  const { t, lang } = useLang()
  const c = t.caseStudy
  const projects = useProjects()
  const profile = useProfile()
  const project = projects.find((p) => p.id === data.id)!
  const tx = (l: { en: string; ar: string }) => l[lang]
  const image = resolveImage(project.image)
  const next = caseStudies[(caseStudies.findIndex((s) => s.id === data.id) + 1) % caseStudies.length]
  const nextProject = projects.find((p) => p.id === next.id)!

  // Page title. LangProvider sets the site title in its own effect (which runs
  // after this one), so apply ours on the next tick.
  useEffect(() => {
    const id = window.setTimeout(() => { document.title = c.pageTitle(project.title) }, 0)
    return () => window.clearTimeout(id)
  }, [c, project.title])

  let n = 0
  return (
    <>
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/85 backdrop-blur-lg dark:border-neutral-800 dark:bg-neutral-950/85">
        <nav className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href={homeHref('#projects')} className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white">
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            {c.back}
          </a>
          <a href={homeHref()} className="hidden items-center gap-2 font-bold text-neutral-900 sm:inline-flex dark:text-white">
            <img src={asset('images/avatar-sm.webp')} alt="" width={28} height={28} className="h-7 w-7 rounded-lg object-cover ring-2 ring-copper-500/70" />
            {profile.name}
          </a>
          <div className="flex items-center gap-2">
            <LangToggle />
            <ThemeToggle />
          </div>
        </nav>
      </header>

      <main id="main" className="mx-auto max-w-4xl px-4 pb-20 sm:px-6">
        {/* Hero */}
        <section className="pt-12 sm:pt-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-copper-600 rtl:tracking-normal dark:text-copper-400">{c.eyebrow}</p>
          <div className="mt-4 flex items-center gap-4">
            <AppIcon project={project} size="lg" />
            <h1 className="text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl dark:text-white">{project.title}</h1>
          </div>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-neutral-600 dark:text-neutral-300">{tx(data.summary)}</p>

          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 sm:grid-cols-4 dark:border-neutral-800 dark:bg-neutral-800">
            {data.facts.map((f) => (
              <div key={f.label.en} className="bg-white p-4 dark:bg-neutral-900">
                <dt className="text-xs uppercase tracking-wider text-neutral-500 rtl:tracking-normal dark:text-neutral-400">{tx(f.label)}</dt>
                <dd className="mt-1 text-sm font-medium text-neutral-900 dark:text-white">{tx(f.value)}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6"><ProjectLinks project={project} /></div>
          {data.scope && <p className="mt-4 rounded-xl border border-copper-200 bg-copper-50/60 px-4 py-3 text-sm text-neutral-700 dark:border-copper-500/30 dark:bg-copper-500/10 dark:text-neutral-300">{tx(data.scope)}</p>}

          {image && (
            <img
              src={image}
              alt={t.projects.preview(project.title)}
              className="mt-10 w-full rounded-3xl border border-neutral-200 object-cover shadow-xl dark:border-neutral-800"
            />
          )}
        </section>

        {/* The problem */}
        <section className="mt-16"><Reveal>
          <Heading n={++n}>{c.sections.context}</Heading>
          <p className="mt-4 max-w-3xl leading-relaxed text-neutral-600 dark:text-neutral-300">{tx(data.context)}</p>
        </Reveal></section>

        {/* What I built */}
        <section className="mt-16"><Reveal>
          <Heading n={++n}>{c.sections.built}</Heading>
          <ul className="mt-5 space-y-3">
            {data.built.map((b) => (
              <li key={b.en} className="flex gap-3 leading-relaxed text-neutral-600 dark:text-neutral-300">
                <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-copper-500" />
                {tx(b)}
              </li>
            ))}
          </ul>
        </Reveal></section>

        {/* Architecture */}
        <section className="mt-16"><Reveal>
          <Heading n={++n}>{c.sections.architecture}</Heading>
          <p className="mt-4 max-w-3xl leading-relaxed text-neutral-600 dark:text-neutral-300">{tx(data.architecture.note)}</p>

          <div className={cn('mt-6 grid gap-4', data.architecture.side && 'md:grid-cols-[minmax(0,1fr)_200px]')}>
            <ol className="space-y-1">
              {data.architecture.layers.map((layer, i) => (
                <li key={layer.name.en}>
                  {i > 0 && <ArrowDown aria-hidden="true" className="mx-auto my-1 h-4 w-4 text-copper-500" />}
                  <div className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900/60">
                    <p className="text-xs font-semibold uppercase tracking-widest text-copper-600 rtl:tracking-normal dark:text-copper-400">{tx(layer.name)}</p>
                    <ul className="mt-2 flex flex-wrap gap-1.5" dir="ltr">
                      {layer.items.map((item) => (
                        <li key={item} className="rounded-lg bg-neutral-100 px-2.5 py-1 font-mono text-xs text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">{item}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
            {data.architecture.side && (
              <div className="h-fit rounded-2xl border border-dashed border-copper-300 bg-copper-50/50 p-4 dark:border-copper-500/40 dark:bg-copper-500/5">
                <p className="text-xs font-semibold uppercase tracking-widest text-copper-700 rtl:tracking-normal dark:text-copper-300">{tx(data.architecture.side.name)}</p>
                <ul className="mt-2 flex flex-wrap gap-1.5 md:flex-col" dir="ltr">
                  {data.architecture.side.items.map((item) => (
                    <li key={item} className="w-fit rounded-lg bg-white px-2.5 py-1 font-mono text-xs text-neutral-700 dark:bg-neutral-900 dark:text-neutral-200">{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {data.flow && (
            <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/60">
              <p className="text-sm font-semibold text-neutral-900 dark:text-white">{tx(data.flow.title)}</p>
              <div dir="ltr" className="mt-4 flex flex-wrap items-center gap-2">
                {data.flow.steps.map((s, i) => (
                  <span key={s} className="inline-flex items-center gap-2">
                    {i > 0 && <ArrowRight aria-hidden="true" className="h-4 w-4 text-neutral-400" />}
                    <span className="rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30">{s}</span>
                  </span>
                ))}
                {data.flow.branch && (
                  <span className="inline-flex items-center gap-2 sm:ms-4">
                    <span className="text-xs text-neutral-400">{c.or}</span>
                    <span className="rounded-full bg-red-50 px-3 py-1 font-mono text-xs font-semibold text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30">{data.flow.branch}</span>
                  </span>
                )}
              </div>
            </div>
          )}
        </Reveal></section>

        {/* Key decisions */}
        <section className="mt-16"><Reveal>
          <Heading n={++n}>{c.sections.decisions}</Heading>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {data.decisions.map((d) => (
              <article key={d.title.en} className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900/60">
                <h3 className="font-semibold text-neutral-900 dark:text-white">{tx(d.title)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{tx(d.body)}</p>
              </article>
            ))}
          </div>
        </Reveal></section>

        {/* Testing */}
        <section className="mt-16"><Reveal>
          <Heading n={++n}>{c.sections.testing}</Heading>
          <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {data.testing.stats.map((s) => (
              <div key={s.value + s.label.en} className="rounded-2xl bg-copper-50 px-4 py-4 text-center dark:bg-copper-500/10">
                <dd className="font-mono text-2xl font-extrabold text-copper-700 dark:text-copper-300" dir="ltr">{s.value}</dd>
                <dt className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">{tx(s.label)}</dt>
              </div>
            ))}
          </dl>
          {data.testing.notes.map((note) => (
            <p key={note.en} className="mt-4 max-w-3xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{tx(note)}</p>
          ))}
        </Reveal></section>

        {/* Outcome */}
        <section className="mt-16"><Reveal>
          <Heading n={++n}>{c.sections.outcome}</Heading>
          {data.outcome.map((o) => (
            <p key={o.en} className="mt-4 max-w-3xl leading-relaxed text-neutral-600 dark:text-neutral-300">{tx(o)}</p>
          ))}
          <div className="mt-6 flex flex-wrap gap-3">
            {data.demo && (
              <a href={homeHref('#demo')} className="inline-flex items-center gap-2 rounded-lg bg-copper-600 px-4 py-2 text-sm font-semibold text-white hover:bg-copper-700">
                <PlayCircle className="h-4 w-4" aria-hidden="true" /> {c.tryDemo}
              </a>
            )}
            {data.code && (
              <a href={homeHref(`#code-${data.id}`)} className="inline-flex items-center gap-2 rounded-lg bg-copper-600 px-4 py-2 text-sm font-semibold text-white hover:bg-copper-700">
                <Code2 className="h-4 w-4" aria-hidden="true" /> {c.seeCode}
              </a>
            )}
          </div>
        </Reveal></section>

        {/* Next */}
        {next.id !== data.id && (
          <a
            href={caseHref(next.id)}
            className="group mt-20 flex items-center justify-between gap-4 rounded-3xl border border-neutral-200 bg-white p-6 transition-colors hover:border-copper-400 dark:border-neutral-800 dark:bg-neutral-900/60"
          >
            <span className="flex items-center gap-4">
              <AppIcon project={nextProject} />
              <span>
                <span className="block text-xs font-semibold uppercase tracking-widest text-copper-600 rtl:tracking-normal dark:text-copper-400">{c.next}</span>
                <span className="block text-lg font-semibold text-neutral-900 dark:text-white">{nextProject.title}</span>
              </span>
            </span>
            <ArrowRight className="h-5 w-5 text-neutral-400 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden="true" />
          </a>
        )}
      </main>
    </>
  )
}
