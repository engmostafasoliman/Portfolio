// ── LangToggle ───────────────────────────────────────────────────────────────
// Switches the whole site between English and Arabic (RTL). Shows the label of
// the language you'd switch TO: "ع" on the English site, "EN" on the Arabic one.
import { Languages } from 'lucide-react'
import { useLang } from '@/i18n/lang'

export function LangToggle() {
  const { t, toggleLang, lang } = useLang()
  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={t.nav.switchLang}
      title={t.nav.switchLang}
      lang={lang === 'ar' ? 'en' : 'ar'}
      className="inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-lg border border-neutral-300 px-2 text-sm font-semibold text-neutral-600 transition-colors hover:border-copper-400 hover:text-copper-600 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-copper-500/60 dark:hover:text-white"
    >
      <Languages className="hidden h-4 w-4 sm:block" aria-hidden="true" />
      <span>{t.nav.langShort}</span>
    </button>
  )
}
