// ── About ────────────────────────────────────────────────────────────────────
// Short bio paragraph (from profile.about) plus a compact "quick facts" grid
// (2 columns; the first fact, Role, spans the full width).
import { Section } from './Section'
import { Reveal } from './Reveal'
import { useProfile } from '@/i18n/content'
import { useLang } from '@/i18n/lang'


export default function About() {
  const profile = useProfile()
  const { t } = useLang()
  return (
    <Section id="about" eyebrow={t.about.eyebrow} title={t.about.title}>
      <div className="grid gap-10 md:grid-cols-[1.6fr_1fr]">
        <Reveal>
          <p className="text-lg leading-relaxed text-neutral-600 dark:text-neutral-300">
            {profile.about}
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-800">
            {t.about.facts.map((f) => (
              <div key={f.label} className="bg-white p-4 first:col-span-2 dark:bg-neutral-900">
                <dt className="text-xs uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {f.label}
                </dt>
                <dd className="mt-1 text-sm font-medium text-neutral-900 dark:text-white">
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </Section>
  )
}
