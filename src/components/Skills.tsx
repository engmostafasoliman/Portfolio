// ── Skills ───────────────────────────────────────────────────────────────────
// One card per skill category (data/skills.ts), each listing its items as Badges.
import { Section } from './Section'
import { Reveal } from './Reveal'
import { Badge } from './ui/Badge'
import { useSkills } from '@/i18n/content'
import { useLang } from '@/i18n/lang'

export default function Skills() {
  const skills = useSkills()
  const { t } = useLang()
  return (
    <Section id="skills" eyebrow={t.skills.eyebrow} title={t.skills.title}>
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
    </Section>
  )
}
