// ── Navbar ───────────────────────────────────────────────────────────────────
// Sticky header. Becomes opaque/blurred after a little scroll, shows inline links
// on desktop and a hamburger (→ <MobileMenu>) on small screens, and hosts the
// theme toggle. Each link jumps to a section id defined in `links` below.
// "Hire me" is a highlighted call-to-action that jumps to #contact; on desktop
// it replaces the plain Contact link, on mobile it sits beside the hamburger
// (the menu still lists Contact). A slim contact bar above the header shows the
// WhatsApp number, relocation note and Abu Dhabi local time/status; it scrolls
// away while the header stays sticky. The search button opens the ⌘K palette.
import { useEffect, useState } from 'react'
import { MapPin, Menu, MessageCircle, Search, Send } from 'lucide-react'
import { asset, cn } from '@/lib/utils'
import { useProfile } from '@/i18n/content'
import { useLang } from '@/i18n/lang'
import { LangToggle } from './LangToggle'
import { ThemeToggle } from './ThemeToggle'
import { MobileMenu, type NavLink } from './MobileMenu'
import { LocalStatus } from './LocalStatus'
import { openPalette } from '@/lib/overlays'

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

const LINK_IDS = ['about', 'projects', 'demo', 'web', 'experience', 'skills', 'contact'] as const

const ctaClass =
  'inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-br from-copper-600 to-sand-600 font-semibold text-white shadow-sm shadow-copper-500/25 transition hover:from-copper-700 hover:to-sand-700 hover:shadow-md hover:shadow-copper-500/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-500'

export default function Navbar() {
  const profile = useProfile()
  const { t } = useLang()
  const links: NavLink[] = LINK_IDS.map((id) => ({ id, label: t.nav[id] }))
  // "+971507527265" → "+971 50 752 7265" for display; wa.me needs digits only.
  const whatsappDigits = profile.whatsapp.replace(/\D/g, '')
  const whatsappDisplay = profile.whatsapp.replace(/^\+971(\d{2})(\d{3})(\d{4})$/, '+971 $1 $2 $3')
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  // Track scroll position so the header can switch to its solid/blurred style.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
    <div className="relative z-40 border-b border-neutral-200/70 bg-neutral-50/80 text-xs text-neutral-600 backdrop-blur dark:border-neutral-800/70 dark:bg-neutral-900/60 dark:text-neutral-400">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6">
        <a
          href={`https://wa.me/${whatsappDigits}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.nav.chatWhatsapp(whatsappDisplay)}
          className="inline-flex items-center gap-1.5 font-medium text-emerald-700 transition-colors hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.nav.whatsapp}</span>
          <span className="whitespace-nowrap font-mono tracking-tight" dir="ltr">{whatsappDisplay}</span>
        </a>
        <span className="flex min-w-0 items-center gap-3">
          <span className="hidden items-center gap-1.5 md:inline-flex">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {profile.relocation}
          </span>
          <LocalStatus className="shrink-0 whitespace-nowrap" />
        </span>
      </div>
    </div>
    <header
      className={cn(
        'sticky top-0 z-40 transition-colors duration-300',
        scrolled
          ? 'border-b border-neutral-200 bg-white/85 backdrop-blur-lg dark:border-neutral-800/80 dark:bg-neutral-950/85'
          : 'border-b border-transparent bg-transparent',
      )}
    >
      <nav
        className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6"
        aria-label={t.nav.primary}
      >
        <a
          href="#main"
          className="flex items-center gap-2 font-bold text-neutral-900 dark:text-white"
        >
          <img
            src={asset('images/avatar-sm.webp')}
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 rounded-xl object-cover ring-2 ring-copper-500/70"
            draggable={false}
          />
          <span className="hidden min-[400px]:inline">{profile.name}</span>
        </a>

        <div className="hidden items-center gap-1 lg:flex">
          {links.filter((link) => link.id !== 'contact').map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className="rounded-lg px-3 py-1.5 text-sm text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800/60 dark:hover:text-white"
            >
              {link.label}
            </a>
          ))}
          <a href="#contact" className={cn(ctaClass, 'ms-2 px-4 py-1.5 text-sm')}>
            <Send className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
            {t.nav.hire}
          </a>
          <div className="ms-2 flex items-center gap-2">
            <button
              type="button"
              onClick={openPalette}
              aria-label={t.palette.open}
              aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-300 px-2.5 text-sm text-neutral-500 transition-colors hover:border-copper-400 hover:text-neutral-800 dark:border-neutral-700 dark:text-neutral-400 dark:hover:text-white"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <kbd className="font-mono text-[11px]" dir="ltr">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
            </button>
            <LangToggle />
            <ThemeToggle />
          </div>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <a href="#contact" className={cn(ctaClass, 'h-9 px-3 text-sm')}>
            {t.nav.hire}
          </a>
          <button
            type="button"
            onClick={openPalette}
            aria-label={t.palette.open}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-300"
          >
            <Search className="h-4 w-4" />
          </button>
          <LangToggle />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={t.nav.openMenu}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? 'mobile-menu' : undefined}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-300"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </nav>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} links={links} />
    </header>
    </>
  )
}
