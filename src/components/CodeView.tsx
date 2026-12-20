// ── CodeView ("View as Dart") ────────────────────────────────────────────────
// An editor-style panel with one tab per file from data/code.ts. Dart is
// coloured by a tiny tokenizer below (comments, strings, keywords, types,
// annotations, numbers) — enough for short excerpts, no library needed.
// Code is always left-to-right, even on the Arabic site.
import { useState } from 'react'
import { Check, Copy, FileCode2, FolderTree } from 'lucide-react'
import { type ProjectCode } from '@/data/code'
import { useLang } from '@/i18n/lang'
import { cn } from '@/lib/utils'

const KEYWORDS = new Set(
  'abstract as async await break case catch class const continue default else enum extends factory false final for if implements import in is late library mixin new null on override part required return static super switch sync this throw true try var void when while with yield'.split(' '),
)

type Token = { text: string; cls?: string }

const RULES: [RegExp, string | ((m: string) => string | undefined)][] = [
  [/^\/\/\/?[^\n]*/, 'text-neutral-500 italic'],
  [/^'(?:\\.|[^'\\\n])*'|^"(?:\\.|[^"\\\n])*"/, 'text-emerald-300'],
  [/^@\w+/, 'text-amber-300'],
  [/^\d+(?:\.\d+)?/, 'text-orange-300'],
  [/^[A-Za-z_$][\w$]*/, (w) => (KEYWORDS.has(w) ? 'text-fuchsia-300' : /^_?\$?[A-Z]/.test(w) ? 'text-sky-300' : undefined)],
  [/^\s+/, ''],
  [/^[^\s\w'"/@$]+|^\//, 'text-neutral-400'],
]

/** Split one line of Dart into coloured tokens (also used by About's code view). */
export function tokenize(line: string): Token[] {
  const out: Token[] = []
  let rest = line
  while (rest) {
    let matched = false
    for (const [re, cls] of RULES) {
      const m = rest.match(re)
      if (m) {
        const text = m[0]
        out.push({ text, cls: typeof cls === 'function' ? cls(text) : cls || undefined })
        rest = rest.slice(text.length)
        matched = true
        break
      }
    }
    if (!matched) {
      out.push({ text: rest[0] })
      rest = rest.slice(1)
    }
  }
  return out
}

export function CodeView({ code }: { code: ProjectCode }) {
  const { t, lang } = useLang()
  const [active, setActive] = useState(() => Math.min(1, code.files.length - 1))
  const [copied, setCopied] = useState(false)
  const file = code.files[Math.min(active, code.files.length - 1)]
  const lines = file.code.split('\n')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(file.code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard blocked — nothing to do */
    }
  }

  return (
    <div>
      <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{lang === 'ar' ? code.noteAr : code.note}</p>

      <div dir="ltr" className="mt-4 overflow-hidden rounded-xl bg-[#16130f] text-left shadow-lg ring-1 ring-black/20 dark:ring-white/10">
        {/* File tabs */}
        <div role="tablist" aria-label={t.code.files} className="flex overflow-x-auto border-b border-white/10 bg-black/30">
          {code.files.map((f, i) => {
            const Icon = f.kind === 'tree' ? FolderTree : FileCode2
            const selected = i === active
            return (
              <button
                key={f.name}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActive(i)}
                className={cn(
                  'flex shrink-0 items-center gap-1.5 border-e border-white/10 px-3 py-2 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-copper-400',
                  selected ? 'bg-[#16130f] text-white shadow-[inset_0_2px_0_#d18a5c]' : 'text-neutral-400 hover:text-neutral-200',
                )}
              >
                <Icon className={cn('h-3.5 w-3.5', selected ? 'text-copper-400' : '')} aria-hidden="true" />
                {f.name}
              </button>
            )
          })}
        </div>

        {/* Path + copy */}
        <div className="flex items-center justify-between gap-3 px-4 pt-3">
          <span className="min-w-0 truncate font-mono text-[11px] text-neutral-500">{file.path}</span>
          <button
            type="button"
            onClick={copy}
            className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-neutral-400 hover:bg-white/10 hover:text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? t.code.copied : t.code.copy}
          </button>
        </div>

        {/* Code */}
        <pre role="tabpanel" aria-label={file.name} className="max-h-[420px] overflow-auto px-4 pb-4 pt-2 font-mono text-[12px] leading-[1.6] text-neutral-200" tabIndex={0}>
          <code>
            {lines.map((line, i) => (
              <div key={i} className="flex">
                <span aria-hidden="true" className="w-8 shrink-0 select-none pe-3 text-right text-neutral-600">{i + 1}</span>
                <span className="whitespace-pre">
                  {file.kind === 'tree'
                    ? <span className={/\/$/.test(line.trim()) ? 'text-sky-300' : undefined}>{line}</span>
                    : tokenize(line).map((tok, j) => (tok.cls ? <span key={j} className={tok.cls}>{tok.text}</span> : tok.text))}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  )
}
