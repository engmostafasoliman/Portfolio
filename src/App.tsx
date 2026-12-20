// ── Root component ───────────────────────────────────────────────────────────
// Composes the one-page portfolio. Section order (top → bottom):
//   Hero → About → Projects → ChargingDemo → Whiteboard → WebWork → Experience → Skills → Contact → Footer
// Everything is wrapped in <ThemeProvider> and <LangProvider> so the light/dark
// and English/Arabic toggles drive the whole tree, and <CanvasBackground> sits behind it all.
import { lazy, Suspense } from 'react'
import { ThemeProvider } from '@/lib/theme'
import { LangProvider, useLang } from '@/i18n/lang'
import { SplashScreen } from '@/components/SplashScreen'
import { CanvasBackground } from '@/components/CanvasBackground'
import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import About from '@/components/About'
import Projects from '@/components/Projects'
import WebWork from '@/components/WebWork'
import Experience from '@/components/Experience'
import Skills from '@/components/Skills'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'

// Code-split: the two interactive demos and the two overlays load in their own
// chunks right after first render, keeping the initial bundle small. While a
// demo loads, a placeholder with the same id keeps #demo / #whiteboard links working.
const ChargingDemo = lazy(() => import('@/components/ChargingDemo'))
const Whiteboard = lazy(() => import('@/components/Whiteboard'))
const CommandPalette = lazy(() => import('@/components/CommandPalette').then((m) => ({ default: m.CommandPalette })))
const RecruiterSummary = lazy(() => import('@/components/RecruiterSummary').then((m) => ({ default: m.RecruiterSummary })))

const placeholder = (id: string) => <section id={id} aria-hidden="true" className="min-h-[900px]" />

/** Keyboard/screen-reader skip link — jumps straight to the content. */
function SkipLink() {
  const { t } = useLang()
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-copper-600 focus:px-4 focus:py-2 focus:font-medium focus:text-white"
    >
      {t.skip}
    </a>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <LangProvider>
      {/* Brief intro overlay on load; fades out to reveal the page */}
      <SplashScreen />

      {/* Animated particle backdrop, fixed behind everything */}
      <CanvasBackground />

      <SkipLink />
      <Navbar />

      {/* Each child is a full section; ids here are the nav/anchor targets */}
      <main id="main">
        <Hero />
        <About />
        <Projects />
        <Suspense fallback={placeholder('demo')}>
          <ChargingDemo />
        </Suspense>
        <Suspense fallback={placeholder('whiteboard')}>
          <Whiteboard />
        </Suspense>
        <WebWork />
        <Experience />
        <Skills />
        <Contact />
      </main>
      <Footer />

      {/* Overlays: ⌘K palette and the 60-second recruiter summary */}
      <Suspense fallback={null}>
        <CommandPalette />
        <RecruiterSummary />
      </Suspense>
      </LangProvider>
    </ThemeProvider>
  )
}
