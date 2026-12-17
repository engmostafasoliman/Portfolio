// ── ProjectLinks ─────────────────────────────────────────────────────────────
// Live-link buttons for a project (App Store / Play Store / website / code /
// client project), or a "No public link" pill when the project has none.
import { ArrowUpRight, FileText, Github, Globe, Smartphone, type LucideIcon } from 'lucide-react'
import { type Project } from '@/data/projects'
import { useLang } from '@/i18n/lang'
import { type Strings } from '@/i18n/strings'

type LinkEntry = { label: string; href: string; icon: LucideIcon }

/** Collect only the links that exist, in a stable display order. */
export function getLinks(project: Project, t: Strings['links']): LinkEntry[] {
  const out: LinkEntry[] = []
  const l = project.links
  if (l?.appStore) out.push({ label: t.appStore, href: l.appStore, icon: Smartphone })
  if (l?.playStore) out.push({ label: t.playStore, href: l.playStore, icon: Smartphone })
  if (l?.website) out.push({ label: t.website, href: l.website, icon: Globe })
  if (l?.github) out.push({ label: t.code, href: l.github, icon: Github })
  if (l?.caseStudy) out.push({ label: t.client, href: l.caseStudy, icon: FileText })
  return out
}

export function ProjectLinks({ project }: { project: Project }) {
  const { t } = useLang()
  const links = getLinks(project, t.links)
  if (links.length === 0) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 dark:text-neutral-500">
        <span className="h-1.5 w-1.5 rounded-full bg-neutral-300 dark:bg-neutral-600" />
        {t.links.none}
      </span>
    )
  }
  return (
    <div className="flex flex-wrap gap-2">
      {links.map(({ label, href, icon: Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-copper-100 hover:text-copper-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-copper-500/20 dark:hover:text-copper-300"
        >
          <Icon className="h-3.5 w-3.5" />
          {label}
          <ArrowUpRight className="h-3 w-3 opacity-60 rtl:-scale-x-100" />
        </a>
      ))}
    </div>
  )
}
