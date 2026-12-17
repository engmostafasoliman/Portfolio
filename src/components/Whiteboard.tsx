// ── Whiteboard ───────────────────────────────────────────────────────────────
// "Draw a shape" playground, framed as the 75″/86″ interactive display the
// WhiteBoard app runs on. Visitors sketch with mouse, finger or pen; on release
// the stroke is recognised (lib/shapeRecognizer.ts) and the rough ink fades
// while the clean shape draws itself in. Toggle snapping off to keep raw ink.
// Opens with three example sketches already snapped, so the first frame shows
// what it does; "Play example" replays them.
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Eraser, Play, Sparkles, Undo2 } from 'lucide-react'
import { Section } from './Section'
import { Reveal } from './Reveal'
import { cn } from '@/lib/utils'
import { useLang } from '@/i18n/lang'
import { recognize, sampleStroke, smoothPath, type Pt, type Shape } from '@/lib/shapeRecognizer'

const W = 960
const H = 540

const COLOURS = {
  copper: '#b86d3f',
  ink: '#1f2937',
  green: '#059669',
  blue: '#2563eb',
} as const
type Colour = keyof typeof COLOURS

type Stroke = { id: number; colour: Colour; raw: Pt[]; shape: Shape; snapped: boolean }

let nextId = 1
const makeStroke = (raw: Pt[], colour: Colour, snap: boolean): Stroke => ({
  id: nextId++,
  colour,
  raw,
  shape: snap ? recognize(raw) : { kind: 'freehand', points: raw },
  snapped: snap,
})

const EXAMPLES: { kind: 'circle' | 'triangle' | 'rectangle' | 'line'; x: number; y: number; size: number; colour: Colour }[] = [
  { kind: 'circle', x: 210, y: 250, size: 190, colour: 'copper' },
  { kind: 'triangle', x: 480, y: 260, size: 200, colour: 'green' },
  { kind: 'rectangle', x: 760, y: 260, size: 150, colour: 'blue' },
]
const exampleStrokes = () => EXAMPLES.map((e, i) => makeStroke(sampleStroke(e.kind, e.x, e.y, e.size, i * 17 + 3), e.colour, true))

function CleanShape({ shape, colour, animate }: { shape: Shape; colour: string; animate: boolean }) {
  const common = {
    fill: 'none',
    stroke: colour,
    strokeWidth: 5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    initial: animate ? { pathLength: 0, opacity: 0.4 } : false,
    animate: { pathLength: 1, opacity: 1 },
    transition: { duration: 0.55, ease: 'easeOut' },
  }
  switch (shape.kind) {
    case 'circle':
    case 'ellipse':
      return <motion.ellipse cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} {...common} />
    case 'rectangle':
    case 'square':
      return <motion.rect x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={4} {...common} />
    case 'triangle':
    case 'polygon':
      return <motion.polygon points={shape.points.map((p) => `${p.x},${p.y}`).join(' ')} {...common} />
    case 'line':
      return <motion.line x1={shape.a.x} y1={shape.a.y} x2={shape.b.x} y2={shape.b.y} {...common} />
    case 'freehand':
      return <path d={smoothPath(shape.points)} fill="none" stroke={colour} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
  }
}

export default function Whiteboard() {
  const reduce = useReducedMotion()
  const { t } = useLang()
  const b = t.board
  const [strokes, setStrokes] = useState<Stroke[]>(exampleStrokes)
  const [current, setCurrent] = useState<Pt[] | null>(null)
  const [colour, setColour] = useState<Colour>('copper')
  const [snap, setSnap] = useState(true)
  const [fresh, setFresh] = useState<Set<number>>(new Set())
  const svgRef = useRef<SVGSVGElement>(null)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])

  const toBoard = (e: ReactPointerEvent): Pt => {
    const r = svgRef.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }
  }

  const commit = (raw: Pt[], c: Colour, doSnap: boolean) => {
    const s = makeStroke(raw, c, doSnap)
    setStrokes((prev) => [...prev, s])
    setFresh((prev) => new Set(prev).add(s.id))
    timers.current.push(window.setTimeout(() => setFresh((prev) => { const n = new Set(prev); n.delete(s.id); return n }), 900))
  }

  const onDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    e.currentTarget.setPointerCapture(e.pointerId)
    setCurrent([toBoard(e)])
  }
  const onMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!current) return
    const p = toBoard(e)
    const last = current[current.length - 1]
    if (Math.hypot(p.x - last.x, p.y - last.y) > 2) setCurrent([...current, p])
  }
  const onUp = () => {
    if (current && current.length > 1) commit(current, colour, snap)
    setCurrent(null)
  }

  const playExample = () => {
    timers.current.forEach(window.clearTimeout)
    setStrokes([])
    exampleStrokes().forEach((s, i) => {
      timers.current.push(window.setTimeout(() => commit(s.raw, s.colour, true), 350 + i * 650))
    })
  }

  const last = strokes[strokes.length - 1]
  const lastLabel = last ? (last.snapped ? b.shapes[last.shape.kind] : b.shapes.freehand) : null

  return (
    <Section id="whiteboard" eyebrow={b.eyebrow} title={b.title} subtitle={b.subtitle}>
      <Reveal>
        {/* Toolbar */}
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div role="radiogroup" aria-label={b.colour} className="flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white p-1.5 dark:border-neutral-800 dark:bg-neutral-900/60">
            {(Object.keys(COLOURS) as Colour[]).map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={colour === c}
                aria-label={b.colours[c]}
                title={b.colours[c]}
                onClick={() => setColour(c)}
                className={cn(
                  'h-7 w-7 rounded-lg ring-offset-2 ring-offset-white transition dark:ring-offset-neutral-900',
                  colour === c ? 'ring-2 ring-copper-500' : 'hover:scale-105',
                )}
                style={{ background: COLOURS[c] }}
              />
            ))}
          </div>

          <label className="inline-flex cursor-pointer select-none items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-200">
            <input id="board-snap" type="checkbox" checked={snap} onChange={(e) => setSnap(e.target.checked)} className="h-4 w-4 accent-copper-600" />
            <Sparkles className="h-4 w-4 text-copper-600 dark:text-copper-400" aria-hidden="true" />
            {b.snap}
          </label>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setStrokes((s) => s.slice(0, -1))} disabled={strokes.length === 0} className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-700 hover:border-copper-300 disabled:opacity-40 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-200">
              <Undo2 className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" /> {b.undo}
            </button>
            <button type="button" onClick={() => { timers.current.forEach(window.clearTimeout); setStrokes([]) }} disabled={strokes.length === 0} className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-700 hover:border-copper-300 disabled:opacity-40 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-200">
              <Eraser className="h-4 w-4" aria-hidden="true" /> {b.clear}
            </button>
            <button type="button" onClick={playExample} className="inline-flex items-center gap-1.5 rounded-xl bg-copper-600 px-3 py-2 text-sm font-semibold text-white hover:bg-copper-700">
              <Play className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" /> {b.example}
            </button>
          </div>
        </div>

        {/* Interactive display */}
        <div className="rounded-[1.6rem] bg-neutral-900 p-3 shadow-2xl shadow-black/20 ring-1 ring-neutral-700/60 sm:p-4 dark:bg-neutral-800">
          <div className="relative overflow-hidden rounded-xl bg-[#fbfaf8]">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label={b.canvasLabel}
              className="block aspect-video w-full cursor-crosshair touch-none select-none"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            >
              <defs>
                <pattern id="board-dots" width="24" height="24" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1.3" fill="#d6d3d1" />
                </pattern>
              </defs>
              <rect width={W} height={H} fill="url(#board-dots)" />

              {strokes.map((s) => {
                const isFresh = fresh.has(s.id) && !reduce
                return (
                  <g key={s.id}>
                    {/* Rough ink fades out as the clean shape draws in */}
                    {s.snapped && s.shape.kind !== 'freehand' && isFresh && (
                      <motion.path
                        d={smoothPath(s.raw)}
                        fill="none"
                        stroke={COLOURS[s.colour]}
                        strokeWidth={4}
                        strokeLinecap="round"
                        initial={{ opacity: 0.85 }}
                        animate={{ opacity: 0 }}
                        transition={{ duration: 0.7 }}
                      />
                    )}
                    <CleanShape shape={s.shape} colour={COLOURS[s.colour]} animate={isFresh} />
                  </g>
                )
              })}

              {current && (
                <path d={smoothPath(current)} fill="none" stroke={COLOURS[colour]} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
              )}
            </svg>

            {/* Hint + status chips */}
            <p className="pointer-events-none absolute inset-x-0 top-3 text-center text-xs font-medium text-neutral-400 sm:text-sm">{b.hint}</p>
            <div aria-live="polite" className="pointer-events-none absolute bottom-3 start-3 flex flex-wrap gap-2">
              {lastLabel && (
                <span className="rounded-full bg-neutral-900/85 px-3 py-1 text-xs font-medium text-white shadow">
                  {last?.snapped && last.shape.kind !== 'freehand' ? `${b.recognised}: ${lastLabel}` : `${b.last}: ${lastLabel}`}
                </span>
              )}
              <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-neutral-600 shadow ring-1 ring-neutral-200">
                {b.count(strokes.length)}
              </span>
            </div>
          </div>
        </div>
        {/* Display stand */}
        <div aria-hidden="true" className="mx-auto h-3 w-24 rounded-b-xl bg-neutral-800 dark:bg-neutral-700" />

        <p className="mt-4 max-w-3xl text-xs text-neutral-500 dark:text-neutral-500">{b.footnote}</p>
      </Reveal>
    </Section>
  )
}
