// ── ThemeToggle ──────────────────────────────────────────────────────────────
// Sun/moon button that flips light ↔ dark via the theme context.
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/lib/theme'
import { useLang } from '@/i18n/lang'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const { t } = useLang()
  const isDark = theme === 'dark'
  const label = isDark ? t.nav.themeToLight : t.nav.themeToDark

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 text-neutral-600 transition-colors hover:border-copper-400 hover:text-copper-600 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-copper-500/60 dark:hover:text-white"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  )
}
