// ── Language provider (English / Arabic) ─────────────────────────────────────
// Stores the chosen language in localStorage ('lang') and mirrors it onto
// <html lang dir>. index.html sets both before first paint (no flash of the
// wrong direction); getInitialLang() reads that back so React stays in sync.
// `t` is the UI string dictionary for the active language (see strings.ts).
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { strings, type Strings } from './strings'

export type Lang = 'en' | 'ar'

type LangContextValue = {
  lang: Lang
  dir: 'ltr' | 'rtl'
  t: Strings
  setLang: (lang: Lang) => void
  toggleLang: () => void
}

const LangContext = createContext<LangContextValue | undefined>(undefined)
const STORAGE_KEY = 'lang'

function getInitialLang(): Lang {
  if (typeof document !== 'undefined' && document.documentElement.lang === 'ar') return 'ar'
  try {
    if (window.localStorage.getItem(STORAGE_KEY) === 'ar') return 'ar'
  } catch {
    /* storage unavailable */
  }
  return 'en'
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(getInitialLang)
  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = dir
    document.title = strings[lang].meta.title
    try {
      window.localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      /* storage unavailable — the choice just won't persist */
    }
  }, [lang, dir])

  const value: LangContextValue = {
    lang,
    dir,
    t: strings[lang],
    setLang,
    toggleLang: () => setLang((l) => (l === 'ar' ? 'en' : 'ar')),
  }
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used within a LangProvider')
  return ctx
}
