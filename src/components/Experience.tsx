// ── Experience ───────────────────────────────────────────────────────────────
// Vertical timeline (a start-side border + dotted markers; flips in RTL) built from
// data/experience.ts.
import { Briefcase, MapPin } from 'lucide-react'
import { Section } from './Section'
import { Reveal } from './Reveal'
import { useExperience } from '@/i18n/content'
import { useLang } from '@/i18n/lang'

export default function Experience() {
  const experience = useExperience()
  const { t } = useLang()
  return (
    <Section id="experience" eyebrow={t.experience.eyebrow} title={t.experience.title}>
      <div className="relative space-y-8 border-s border-neutral-200 ps-8 dark:border-neutral-800">
        {experience.map((job, i) => (
          <Reveal key={`${job.company}-${job.period}`} delay={Math.min(i * 0.08, 0.24)}>
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute -start-[2.75rem] flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-copper-600 text-white dark:border-neutral-950"
              >
                <Briefcase className="h-3 w-3" />
              </span>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">{job.role}</h3>
                <span className="text-sm font-medium text-copper-600 dark:text-copper-400">
                  {job.period}
                </span>
              </div>
              <p className="mt-0.5 font-medium text-neutral-700 dark:text-neutral-300">{job.company}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-sm text-neutral-500 dark:text-neutral-400">
                <MapPin className="h-3.5 w-3.5" /> {job.location}
              </p>
              {job.description && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {job.description}
                </p>
              )}
              {job.bullets && job.bullets.length > 0 && (
                <ul className="mt-3 max-w-2xl space-y-2">
                  {job.bullets.map((bullet, b) => (
                    <li
                      key={b}
                      className="relative ps-5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute start-0 top-2 h-1.5 w-1.5 rounded-full bg-copper-500/70"
                      />
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
