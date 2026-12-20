// ── WebWork ("live browser frames") ─────────────────────────────────────────
// Each production site (data/webWork.ts) sits in a browser window with its
// real address. The viewport holds a full-page screenshot: hovering (or
// tapping, on touch screens) scrolls it slowly from top to bottom, so visitors
// see the whole page without leaving. Bilingual sites get an EN | AR switch in
// the toolbar that swaps to the Arabic page and address. Screenshots are
// 720px wide and lazy-loaded; with reduced motion the scroll jumps instead of
// gliding.
import { useState } from 'react'
import { ArrowUpRight, Lock, MousePointer2, RotateCw } from 'lucide-react'
import { Section } from './Section'
import { Reveal } from './Reveal'
import { Badge } from './ui/Badge'
import { useWebWork } from '@/i18n/content'
import { useLang } from '@/i18n/lang'
import { cn, resolveImage } from '@/lib/utils'
import { type WebProject } from '@/data/webWork'

function BrowserCard({ site }: { site: WebProject }) {
  const { t } = useLang()
  const [lang, setLang] = useState<'en' | 'ar'>('en')
  const [scrolling, setScrolling] = useState(false)
  const ar = lang === 'ar' && !!site.arImage
  const url = ar ? site.arUrl! : site.url
  const image = resolveImage(ar ? site.arImage : site.image)
  const address = url.replace(/^https?:\/\//, '').replace(/\/$/, '')

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-shadow hover:shadow-xl dark:border-neutral-800 dark:bg-neutral-900/50">
      {/* Browser toolbar */}
      <div dir="ltr" className="flex items-center gap-2 border-b border-neutral-200 bg-neutral-100 px-3 py-2 dark:border-neutral-800 dark:bg-neutral-900">
        <span className="hidden gap-1.5 sm:flex" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <RotateCw className="hidden h-3.5 w-3.5 text-neutral-400 sm:block" aria-hidden="true" />
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          aria-label={t.web.open(site.name)}
          className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-white px-2.5 py-1 font-mono text-[11.5px] text-neutral-600 ring-1 ring-neutral-200 transition-colors hover:text-copper-700 dark:bg-neutral-800 dark:text-neutral-300 dark:ring-neutral-700 dark:hover:text-copper-300"
        >
          <Lock className="h-3 w-3 shrink-0 text-emerald-600" aria-hidden="true" />
          <span className="truncate">{address}</span>
          <ArrowUpRight className="ms-auto h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
        </a>
        {site.arImage && (
          <div role="radiogroup" aria-label={t.web.language} className="flex shrink-0 rounded-md bg-white p-0.5 ring-1 ring-neutral-200 dark:bg-neutral-800 dark:ring-neutral-700">
            {(['en', 'ar'] as const).map((l) => (
              <button
                key={l}
                type="button"
                role="radio"
                aria-checked={lang === l}
                onClick={() => setLang(l)}
                className={cn(
                  'rounded px-1.5 py-0.5 text-[11px] font-semibold transition-colors',
                  lang === l ? 'bg-copper-600 text-white' : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-white',
                )}
              >
                {l === 'en' ? 'EN' : 'ع'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Viewport: the full-page screenshot glides down on hover / tap */}
      <button
        type="button"
        onClick={() => setScrolling((s) => !s)}
        aria-pressed={scrolling}
        aria-label={t.web.scroll(site.name)}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-800"
      >
        {image && (
          <img
            key={image}
            src={image}
            alt={t.web.alt(site.name)}
            loading="lazy"
            decoding="async"
            className={cn(
              'absolute inset-0 h-full w-full object-cover object-top transition-[object-position] ease-in-out motion-reduce:transition-none',
              'duration-700 group-hover:object-bottom group-hover:duration-[9000ms]',
              scrolling && 'object-bottom duration-[9000ms]',
            )}
          />
        )}
        {/* Hint chip */}
        <span className="pointer-events-none absolute bottom-3 end-3 inline-flex items-center gap-1 rounded-full bg-neutral-900/75 px-2.5 py-1 text-[11px] font-medium text-white opacity-90 backdrop-blur transition-opacity group-hover:opacity-0">
          <MousePointer2 className="h-3 w-3" aria-hidden="true" />
          <span className="hidden [@media(hover:hover)]:inline">{t.web.hint}</span>
          <span className="[@media(hover:hover)]:hidden">{t.web.hintTouch}</span>
        </span>
      </button>

      {/* Details */}
      <div className="flex flex-1 flex-col p-5">
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-lg font-semibold text-neutral-900 hover:text-copper-600 dark:text-white dark:hover:text-copper-400"
        >
          <span dir="ltr">{site.name}</span>
          <ArrowUpRight className="h-4 w-4 opacity-60 rtl:-scale-x-100" />
        </a>
        <p className="mt-2 flex-1 text-sm text-neutral-600 dark:text-neutral-400">{site.description ?? ' '}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {site.tags.map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function WebWork() {
  const webWork = useWebWork()
  const { t } = useLang()
  return (
    <Section id="web" eyebrow={t.web.eyebrow} title={t.web.title} subtitle={t.web.subtitle}>
      <div className="grid gap-6 sm:grid-cols-2">
        {webWork.map((site, i) => (
          <Reveal key={site.id} delay={Math.min(i * 0.05, 0.2)} className="h-full">
            <BrowserCard site={site} />
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
