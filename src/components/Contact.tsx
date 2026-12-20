// ── Contact ("chat") ────────────────────────────────────────────────────────
// Email + social links on one side; on the other, a phone with a chat thread.
// When the section scrolls into view, "Mostafa" types three intro bubbles,
// then quick replies appear (I'm hiring / Freelance project / Just saying hi),
// or the visitor types their own message. Choosing one shows it as their
// bubble and answers with two buttons that open WhatsApp or the mail app
// with that text pre-filled. Nothing is sent automatically: the visitor still
// presses send in their own app. The header shows "online" during Abu Dhabi
// working hours (see LocalStatus), otherwise "away".
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { ChevronLeft, Github, Linkedin, Mail, MessageCircle, RotateCcw, SendHorizontal } from 'lucide-react'
import { Section } from './Section'
import { Reveal } from './Reveal'
import { Button } from './ui/Button'
import { PhoneFrame } from './PhoneFrame'
import { readClock } from './LocalStatus'
import { profile } from '@/data/profile'
import { useLang } from '@/i18n/lang'
import { useTheme } from '@/lib/theme'
import { asset, cn } from '@/lib/utils'

type Topic = 'hiring' | 'freelance' | 'hello'
type Message = { id: number; from: 'me' | 'them'; text: string; draft?: string }

let nextId = 1

export default function Contact() {
  const { t, lang } = useLang()
  const { theme } = useTheme()
  const c = t.contact.chat
  const reduce = useReducedMotion()
  const phoneRef = useRef<HTMLDivElement>(null)
  const inView = useInView(phoneRef, { once: true, amount: 0.4 })
  const scrollRef = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [typing, setTyping] = useState(false)
  const [introDone, setIntroDone] = useState(false)
  const [answered, setAnswered] = useState(false)
  const [draft, setDraft] = useState('')
  const online = readClock().state === 'working'

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, reduce ? 0 : ms))
  const clearTimers = () => { timers.current.forEach(window.clearTimeout); timers.current = [] }
  useEffect(() => clearTimers, [])

  // Play the intro once the phone is on screen (and again after a language switch).
  const playIntro = () => {
    clearTimers()
    setMessages([])
    setIntroDone(false)
    setAnswered(false)
    let at = 300
    c.intro.forEach((text, i) => {
      later(() => setTyping(true), at)
      at += 700 + Math.min(text.length * 12, 900)
      later(() => {
        setTyping(false)
        setMessages((m) => [...m, { id: nextId++, from: 'me', text }])
        if (i === c.intro.length - 1) setIntroDone(true)
      }, at)
      at += 250
    })
  }
  useEffect(() => {
    if (inView) playIntro()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- replay only when visibility or language changes
  }, [inView, lang])

  // Keep the newest bubble in view.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: reduce ? 'auto' : 'smooth' })
  }, [messages, typing, introDone, reduce])

  const ask = (text: string) => {
    const clean = text.trim()
    if (!clean || answered) return
    setAnswered(true)
    setMessages((m) => [...m, { id: nextId++, from: 'them', text: clean }])
    later(() => setTyping(true), 400)
    later(() => {
      setTyping(false)
      setMessages((m) => [...m, { id: nextId++, from: 'me', text: c.answer, draft: clean }])
    }, 1300)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    ask(draft)
    setDraft('')
  }

  const whatsapp = (text: string) => `https://wa.me/${profile.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`
  const mail = (text: string) => `mailto:${profile.email}?subject=${encodeURIComponent(c.emailSubject)}&body=${encodeURIComponent(text)}`

  return (
    <Section id="contact" eyebrow={t.contact.eyebrow} title={t.contact.title} subtitle={t.contact.subtitle}>
      <div className="grid items-start gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,320px)] lg:gap-16">
        {/* Classic contact */}
        <Reveal>
          <div className="rounded-2xl border border-neutral-200 bg-white p-8 dark:border-neutral-800 dark:bg-neutral-900/50">
            <p className="text-sm text-neutral-500 dark:text-neutral-400">{t.contact.emailAt}</p>
            <a href={`mailto:${profile.email}`} className="break-all text-lg font-semibold text-neutral-900 hover:text-copper-600 dark:text-white dark:hover:text-copper-400">
              {profile.email}
            </a>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href={`mailto:${profile.email}`}>
                <Mail className="h-4 w-4" /> {t.contact.email}
              </Button>
              <Button href={`https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" variant="secondary">
                <MessageCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> {t.hero.whatsapp}
              </Button>
              <Button href={profile.links.linkedin} target="_blank" rel="noreferrer" variant="secondary">
                <Linkedin className="h-4 w-4" /> LinkedIn
              </Button>
              <Button href={profile.links.github} target="_blank" rel="noreferrer" variant="secondary">
                <Github className="h-4 w-4" /> GitHub
              </Button>
            </div>
          </div>
        </Reveal>

        {/* Chat phone */}
        <div ref={phoneRef} role="region" aria-label={c.phone}>
          <PhoneFrame statusTone={theme === 'dark' ? 'light' : 'dark'} screenClassName="bg-[#efeae2] dark:bg-[#0b141a]">
            <div className="flex h-full flex-col">
              {/* Chat header */}
              <div className="flex items-center gap-2 border-b border-black/5 bg-white/90 px-3 pb-2.5 pt-11 backdrop-blur dark:border-white/5 dark:bg-[#1f2c34]">
                <ChevronLeft className="h-5 w-5 text-sky-600 rtl:rotate-180 dark:text-sky-400" aria-hidden="true" />
                <img src={asset('images/avatar-sm.webp')} alt="" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-[13px] font-semibold text-neutral-900 dark:text-white">{c.header}</p>
                  <p className={cn('text-[11px]', typing ? 'text-emerald-600 dark:text-emerald-400' : 'text-neutral-500 dark:text-neutral-400')}>
                    {typing ? c.typing : online ? c.online : c.away}
                  </p>
                </div>
              </div>

              {/* Thread */}
              <div ref={scrollRef} aria-live="polite" className="flex-1 space-y-1.5 overflow-y-auto px-3 py-3">
                <AnimatePresence initial={false}>
                  {messages.map((m) => (
                    <motion.div
                      key={m.id}
                      initial={reduce ? false : { opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className={cn('flex', m.from === 'me' ? 'justify-start' : 'justify-end')}
                    >
                      <div
                        className={cn(
                          'max-w-[85%] rounded-2xl px-3 py-1.5 text-[12.5px] leading-snug shadow-sm',
                          m.from === 'me'
                            ? 'rounded-ss-md bg-white text-neutral-900 dark:bg-[#1f2c34] dark:text-neutral-100'
                            : 'rounded-se-md bg-[#d9fdd3] text-neutral-900 dark:bg-[#005c4b] dark:text-white',
                        )}
                      >
                        {m.text}
                        {m.draft && (
                          <div className="mt-2 grid gap-1.5">
                            <a href={whatsapp(m.draft)} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-2 py-1.5 text-[12px] font-semibold text-white hover:bg-emerald-700">
                              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> {c.viaWhatsapp}
                            </a>
                            <a href={mail(m.draft)} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-neutral-100 px-2 py-1.5 text-[12px] font-semibold text-neutral-800 hover:bg-neutral-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20">
                              <Mail className="h-3.5 w-3.5" aria-hidden="true" /> {c.viaEmail}
                            </a>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {typing && (
                  <div className="flex justify-start" aria-hidden="true">
                    <div className="flex gap-1 rounded-2xl rounded-ss-md bg-white px-3 py-2.5 shadow-sm dark:bg-[#1f2c34]">
                      {[0, 1, 2].map((d) => (
                        <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400" style={{ animationDelay: `${d * 150}ms` }} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick replies */}
                {introDone && !answered && (
                  <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap justify-end gap-1.5 pt-1" role="group" aria-label={c.replies}>
                    {(Object.keys(c.topics) as Topic[]).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => ask(c.topics[k].text)}
                        className="rounded-full border border-emerald-600/40 bg-white px-2.5 py-1 text-[11.5px] font-medium text-emerald-700 hover:bg-emerald-50 dark:border-emerald-400/40 dark:bg-[#1f2c34] dark:text-emerald-300"
                      >
                        {c.topics[k].label}
                      </button>
                    ))}
                  </motion.div>
                )}
                {answered && !typing && (
                  <div className="flex justify-center pt-1">
                    <button type="button" onClick={playIntro} className="inline-flex items-center gap-1 rounded-full bg-black/5 px-2.5 py-1 text-[11px] text-neutral-600 hover:bg-black/10 dark:bg-white/10 dark:text-neutral-300">
                      <RotateCcw className="h-3 w-3" aria-hidden="true" /> {c.restart}
                    </button>
                  </div>
                )}
              </div>

              {/* Composer */}
              <form onSubmit={onSubmit} className="flex items-center gap-2 bg-white/90 px-2.5 pb-7 pt-2 dark:bg-[#1f2c34]">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  disabled={!introDone || answered}
                  placeholder={c.placeholder}
                  aria-label={c.placeholder}
                  className="min-w-0 flex-1 rounded-full bg-neutral-100 px-3 py-1.5 text-[12.5px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-0 disabled:opacity-60 dark:bg-[#2a3942] dark:text-white"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || !introDone || answered}
                  aria-label={c.send}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white disabled:opacity-40"
                >
                  <SendHorizontal className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                </button>
              </form>
            </div>
          </PhoneFrame>
        </div>
      </div>
    </Section>
  )
}
