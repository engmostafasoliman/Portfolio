// ── About ────────────────────────────────────────────────────────────────────
// Short bio paragraph (from profile.about) plus a compact "quick facts" grid.
import { Section } from './Section'
import { Reveal } from './Reveal'
import { profile } from '@/data/profile'

const facts = [
  { label: 'Role', value: 'Mobile Engineer (3+ yrs)' },
  { label: 'Based in', value: 'Abu Dhabi, UAE' },
  { label: 'Open to', value: 'relocation' },
  { label: 'Learning', value: 'Node.js (fullstack mobile)' },
]

export default function About() {
  return (
    <Section id="about" eyebrow="About" title="A bit about me">
      <div className="grid gap-10 md:grid-cols-[1.6fr_1fr]">
        <Reveal>
          <p className="text-lg leading-relaxed text-neutral-600 dark:text-neutral-300">
            {profile.about}
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-800">
            {facts.map((f) => (
              <div key={f.label} className="bg-white p-4 dark:bg-neutral-900">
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
