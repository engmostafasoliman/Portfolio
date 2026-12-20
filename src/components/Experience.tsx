// ── Experience ("Version History") ──────────────────────────────────────────
// Career shown as an App Store listing's version history: the app is "me",
// each job is a release (newest = highest version, marked Current), its CV
// bullets are the release notes with a New / Shipped / Improved tag
// (data/experience.ts `tags`), and the degree closes the list as the 0.9 beta.
// Versions are counted from the bottom: oldest job = 1.0. Logical classes keep
// the layout right in RTL.
import { GraduationCap, MapPin } from 'lucide-react'
import { Section } from './Section'
import { Reveal } from './Reveal'
import { useExperience, useProfile } from '@/i18n/content'
import { useLang } from '@/i18n/lang'
import { asset, cn } from '@/lib/utils'
import { type ReleaseTag } from '@/data/experience'

const TAG_STYLE: Record<ReleaseTag, string> = {
  new: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  shipped: 'bg-copper-50 text-copper-700 ring-copper-200 dark:bg-copper-500/10 dark:text-copper-300 dark:ring-copper-500/30',
  improved: 'bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/30',
}

export default function Experience() {
  const experience = useExperience()
  const profile = useProfile()
  const { t } = useLang()
  const e = t.experience

  return (
    <Section id="experience" eyebrow={e.eyebrow} title={e.title} subtitle={e.subtitle}>
      <Reveal>
        <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900/50">
          {/* App listing header */}
          <div className="flex items-center gap-4 border-b border-neutral-200 p-5 sm:p-6 dark:border-neutral-800">
            <img src={asset('images/avatar-sm.webp')} alt="" width={64} height={64} className="h-16 w-16 rounded-[18px] object-cover shadow-md ring-1 ring-black/10" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-bold text-neutral-900 dark:text-white">{profile.name}</p>
              <p className="truncate text-sm text-neutral-500 dark:text-neutral-400">{e.appSubtitle}</p>
            </div>
            <a
              href="#contact"
              className="shrink-0 rounded-full bg-copper-600 px-5 py-1.5 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-copper-700 rtl:tracking-normal"
            >
              {e.hire}
            </a>
          </div>

          <div className="p-5 sm:p-6">
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white">{e.history}</h3>

            <ol className="mt-4 divide-y divide-neutral-200 dark:divide-neutral-800">
              {experience.map((job, i) => {
                const version = `${experience.length - i}.0`
                const current = i === 0
                return (
                  <li key={`${job.company}-${job.period}`} className="py-5 first:pt-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <p className="inline-flex items-center gap-2 font-semibold text-neutral-900 dark:text-white">
                        <span>{e.version(version)}</span>
                        {current && (
                          <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[11px] font-bold text-white">{e.current}</span>
                        )}
                      </p>
                      <span className="text-sm text-neutral-500 dark:text-neutral-400">{job.period}</span>
                    </div>
                    <p className="mt-1 font-medium text-neutral-800 dark:text-neutral-200">
                      {job.role} <span className="text-neutral-400">·</span> {job.company}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-sm text-neutral-500 dark:text-neutral-400">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {job.location}
                    </p>
                    {job.description && <p className="mt-2 max-w-3xl text-sm text-neutral-600 dark:text-neutral-400">{job.description}</p>}

                    {job.bullets && job.bullets.length > 0 && (
                      <>
                        <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-neutral-400 rtl:tracking-normal">{e.whatsNew}</p>
                        <ul className="mt-2 max-w-3xl space-y-2.5">
                          {job.bullets.map((bullet, b) => {
                            const tag = job.tags?.[b]
                            return (
                              <li key={b} className="flex flex-col gap-1 text-sm leading-relaxed text-neutral-600 sm:flex-row sm:gap-3 dark:text-neutral-400">
                                {tag ? (
                                  <span className={cn('mt-0.5 h-fit w-fit shrink-0 rounded-md sm:w-[4.75rem] px-1.5 py-0.5 text-center text-[11px] font-semibold ring-1', TAG_STYLE[tag])}>
                                    {e.tags[tag]}
                                  </span>
                                ) : (
                                  <span aria-hidden="true" className="mt-2 hidden h-1.5 w-1.5 shrink-0 rounded-full bg-copper-500/70 sm:block" />
                                )}
                                <span>{bullet}</span>
                              </li>
                            )
                          })}
                        </ul>
                      </>
                    )}
                  </li>
                )
              })}

              {/* The degree, as the pre-release */}
              <li className="py-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <p className="inline-flex items-center gap-2 font-semibold text-neutral-900 dark:text-white">
                    <span>{e.version(e.beta.version)}</span>
                  </p>
                  <span className="text-sm text-neutral-500 dark:text-neutral-400">{e.beta.period}</span>
                </div>
                <p className="mt-1 inline-flex items-center gap-1.5 font-medium text-neutral-800 dark:text-neutral-200">
                  <GraduationCap className="h-4 w-4 text-copper-500" aria-hidden="true" />
                  {e.beta.role} <span className="text-neutral-400">·</span> {e.beta.company}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-sm text-neutral-500 dark:text-neutral-400">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {e.beta.location}
                </p>
                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{e.beta.note}</p>
              </li>
            </ol>
          </div>
        </div>
      </Reveal>
    </Section>
  )
}
