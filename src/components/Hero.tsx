// ── Hero ─────────────────────────────────────────────────────────────────────
// Above-the-fold intro: availability badge, name, role, tagline, the four CTAs
// (View Projects / Download CV / Contact / WhatsApp), location, and the portrait. The
// animated backdrop now lives in <CanvasBackground>, not here.
import { motion, useReducedMotion, type Variants } from 'framer-motion'
import { ArrowRight, Download, Mail, MapPin, MessageCircle, Timer } from 'lucide-react'
import { useProfile } from '@/i18n/content'
import { useLang } from '@/i18n/lang'
import { asset } from '@/lib/utils'
import { Button } from './ui/Button'
import { openSummary } from '@/lib/overlays'

export default function Hero() {
  const reduce = useReducedMotion()
  const profile = useProfile()
  const { t } = useLang()

  // Parent cascades its children in one after another; each child fades/rises.
  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: reduce ? 0 : 0.1, delayChildren: 0.05 } },
  }
  const item: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  }

  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 sm:py-28 md:grid-cols-[1.3fr_1fr] md:py-32">
        <motion.div variants={container} initial="hidden" animate="visible">
          <motion.span
            variants={item}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
          >
            <span className="relative flex h-2 w-2">
              {!reduce && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            {t.hero.open} · {profile.relocation}
          </motion.span>

          <motion.h1
            variants={item}
            className="mt-6 text-4xl font-bold tracking-tight text-neutral-900 dark:text-white sm:text-5xl md:text-6xl"
          >
            {profile.name}
          </motion.h1>
          <motion.p variants={item} className="text-gradient mt-3 text-xl font-semibold sm:text-2xl">
            {profile.role}
          </motion.p>

          <motion.p
            variants={item}
            className="mt-6 max-w-xl text-base leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-lg"
          >
            {profile.tagline}
          </motion.p>

          <motion.div variants={item} className="mt-8 flex flex-wrap gap-3">
            <Button href="#projects">
              {t.hero.viewProjects} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Button>
            <Button href={asset(profile.cv)} variant="secondary" download>
              <Download className="h-4 w-4" /> {t.hero.downloadCv}
            </Button>
            <Button href="#contact" variant="secondary">
              <Mail className="h-4 w-4" /> {t.hero.contact}
            </Button>
            <Button
              href={`https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              className="hover:border-emerald-500 hover:text-emerald-700 dark:hover:border-emerald-500/60 dark:hover:text-emerald-300"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> {t.hero.whatsapp}
            </Button>
          </motion.div>

          <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-neutral-500 dark:text-neutral-400">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-copper-500" />
              {profile.location}
            </span>
            {/* Recruiter mode: the whole profile on one screen */}
            <button
              type="button"
              onClick={openSummary}
              className="inline-flex items-center gap-1.5 rounded-full border border-copper-300 bg-copper-50 px-3 py-1 font-medium text-copper-700 transition-colors hover:border-copper-500 hover:bg-copper-100 dark:border-copper-500/40 dark:bg-copper-500/10 dark:text-copper-300 dark:hover:bg-copper-500/20"
            >
              <Timer className="h-4 w-4" aria-hidden="true" />
              {t.recruiter.button}
            </button>
          </motion.div>
        </motion.div>

        <motion.div
          className="flex justify-center md:justify-end"
          initial={{ opacity: 0, scale: reduce ? 1 : 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
        >
          {/* Gentle continuous float (skipped under reduced motion). */}
          <motion.div
            className="relative"
            animate={reduce ? undefined : { y: [0, -10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div
              aria-hidden="true"
              className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-copper-500/30 to-sand-500/30 blur-xl dark:from-copper-500/20 dark:to-sand-500/10"
            />
            <img
              src={asset(profile.photo)}
              alt={t.hero.portraitAlt(profile.name)}
              width={320}
              height={384}
              loading="eager"
              // lowercase HTML attribute: React 18 doesn't know `fetchPriority` yet
              {...{ fetchpriority: 'high' }}
              className="relative h-80 w-72 rounded-[2rem] object-cover object-top shadow-xl sm:h-96 sm:w-80"
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
