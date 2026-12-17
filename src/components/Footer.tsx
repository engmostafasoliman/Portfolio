// ── Footer ───────────────────────────────────────────────────────────────────
// Social/email icon links (LinkedIn, GitHub, email) + copyright line.
import { Github, Linkedin, Mail, type LucideIcon } from 'lucide-react'
import { profile } from '@/data/profile'
import { useProfile } from '@/i18n/content'
import { useLang } from '@/i18n/lang'

type Social = { label: string; href: string; icon: LucideIcon; external: boolean }

const socials: Social[] = [
  { label: 'LinkedIn', href: profile.links.linkedin, icon: Linkedin, external: true },
  { label: 'GitHub', href: profile.links.github, icon: Github, external: true },
  { label: 'Email', href: `mailto:${profile.email}`, icon: Mail, external: false },
]

export default function Footer() {
  const year = new Date().getFullYear()
  const { name } = useProfile()
  const { t } = useLang()

  return (
    <footer className="border-t border-neutral-200 py-10 dark:border-neutral-800">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 sm:px-6">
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
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          © {year} {name}. {t.footer.built}
        </p>
      </div>
    </footer>
  )
}
