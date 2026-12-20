// ── About ────────────────────────────────────────────────────────────────────
// Short bio paragraph (from profile.about) plus a compact "quick facts" grid
// (2 columns; the first fact, Role, spans the full width).
// A "Read as code" toggle swaps the bio for the same facts written as a Dart
// class, coloured by CodeView's tokenizer. Experience is computed from the
// career start (data/pubspec.ts), so it stays current. Code is always LTR.
import { useMemo, useState } from 'react'
import { Code2, FileText } from 'lucide-react'
import { Section } from './Section'
import { Reveal } from './Reveal'
import { tokenize } from './CodeView'
import { useProfile } from '@/i18n/content'
import { useLang } from '@/i18n/lang'
import { careerVersion } from '@/data/pubspec'
import { cn } from '@/lib/utils'

function aboutAsDart(years: number, months: number) {
  return `class MostafaSoliman extends SoftwareEngineer {
  const MostafaSoliman();

  @override
  String get role => 'Software Engineer · Flutter specialist';
  Duration get experience => years(${years}) + months(${months});
  String get basedIn => 'Abu Dhabi, UAE';
  List<String> get openTo => ['Full-time roles', 'Freelance', 'Relocation'];

  // Hands-on
  List<String> get mobile => ['Flutter', 'Dart', 'Bloc / Cubit', 'Riverpod'];
  List<String> get realtime => ['WebSocket', 'OCPP 1.6J', 'Socket.IO'];
  List<String> get testing => ['bloc_test', 'Mockito', 'mocktail'];

  // AI-assisted (Claude Code, Cursor)
  List<String> get web => ['MongoDB', 'Express', 'React', 'Node.js', 'TypeScript'];

  @override
  Future<void> ship(Feature feature) async {
    await feature.design(architecture: CleanArchitecture());
    await feature.test();
    await feature.release(to: [AppStore(), PlayStore()]);
  }
}`
}

export default function About() {
  const profile = useProfile()
  const { t } = useLang()
  const [view, setView] = useState<'text' | 'code'>('text')
  const lines = useMemo(() => {
    const { years, months } = careerVersion()
    return aboutAsDart(years, months).split('\n')
  }, [])

  return (
    <Section id="about" eyebrow={t.about.eyebrow} title={t.about.title}>
      <div className="grid gap-10 md:grid-cols-[1.6fr_1fr]">
        <Reveal>
          {/* Text / code toggle */}
          <div role="tablist" aria-label={t.about.views} className="mb-5 inline-flex rounded-xl bg-neutral-100 p-1 dark:bg-neutral-800/70">
            {(['text', 'code'] as const).map((v) => {
              const Icon = v === 'code' ? Code2 : FileText
              return (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={view === v}
                  onClick={() => setView(v)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors',
                    view === v ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-950 dark:text-white' : 'text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200',
                  )}
                >
                  <Icon className={cn('h-4 w-4', v === 'code' && 'text-copper-600 dark:text-copper-400')} aria-hidden="true" />
                  {v === 'code' ? t.about.code : t.about.text}
                </button>
              )
            })}
          </div>

          {view === 'text' ? (
            <p className="text-lg leading-relaxed text-neutral-600 dark:text-neutral-300">{profile.about}</p>
          ) : (
            <div dir="ltr" className="overflow-hidden rounded-2xl bg-[#16130f] text-left shadow-lg ring-1 ring-black/20 dark:ring-white/10">
              <div className="flex items-center gap-2 border-b border-white/10 bg-black/30 px-4 py-2.5">
                <span className="flex gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                </span>
                <span className="ms-2 font-mono text-xs text-neutral-400">lib/me.dart</span>
              </div>
              <pre className="overflow-x-auto px-4 py-3 font-mono text-[12.5px] leading-[1.7] text-neutral-200" tabIndex={0}>
                <code>
                  {lines.map((line, i) => (
                    <div key={i} className="flex">
                      <span aria-hidden="true" className="w-8 shrink-0 select-none pe-3 text-right text-neutral-600">{i + 1}</span>
                      <span className="whitespace-pre">
                        {tokenize(line).map((tok, j) => (tok.cls ? <span key={j} className={tok.cls}>{tok.text}</span> : tok.text))}
                      </span>
                    </div>
                  ))}
                </code>
              </pre>
            </div>
          )}
        </Reveal>
        <Reveal delay={0.1}>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-800">
            {t.about.facts.map((f) => (
              <div key={f.label} className="bg-white p-4 first:col-span-2 dark:bg-neutral-900">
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
