// ── Shape recognizer ─────────────────────────────────────────────────────────
// Turns one freehand stroke into a clean shape, entirely client-side:
//   line      — the stroke is nearly straight
//   triangle  — closed, simplifies to 3 corners
//   rectangle / square — closed, 4 corners that fill their bounding box
//   ellipse / circle   — closed and every point sits near the fitted ellipse
//   polygon   — closed, 4–8 corners that aren't a rectangle
//   freehand  — anything else (smoothed, kept as drawn)
// Pipeline: resample to evenly spaced points → closedness / straightness →
// Ramer–Douglas–Peucker corner count → ellipse-fit error.

export type Pt = { x: number; y: number }

export type Shape =
  | { kind: 'line'; a: Pt; b: Pt }
  | { kind: 'circle' | 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { kind: 'rectangle' | 'square'; x: number; y: number; w: number; h: number }
  | { kind: 'triangle' | 'polygon'; points: Pt[] }
  | { kind: 'freehand'; points: Pt[] }

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y)

function pathLength(pts: Pt[]): number {
  let len = 0
  for (let i = 1; i < pts.length; i++) len += dist(pts[i - 1], pts[i])
  return len
}

/** Resample to n points evenly spaced along the stroke. */
function resample(pts: Pt[], n = 64): Pt[] {
  const interval = pathLength(pts) / (n - 1)
  if (!isFinite(interval) || interval === 0) return pts.slice()
  const out: Pt[] = [pts[0]]
  const src = pts.slice()
  let acc = 0
  for (let i = 1; i < src.length; i++) {
    const d = dist(src[i - 1], src[i])
    if (acc + d >= interval) {
      const t = (interval - acc) / d
      const q = { x: src[i - 1].x + t * (src[i].x - src[i - 1].x), y: src[i - 1].y + t * (src[i].y - src[i - 1].y) }
      out.push(q)
      src.splice(i, 0, q)
      acc = 0
    } else acc += d
  }
  while (out.length < n) out.push(pts[pts.length - 1])
  return out
}

function bbox(pts: Pt[]) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const p of pts) {
    minX = Math.min(minX, p.x); minY = Math.min(minY, p.y)
    maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y)
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY }
}

function perpDist(p: Pt, a: Pt, b: Pt): number {
  const len = dist(a, b)
  if (len === 0) return dist(p, a)
  return Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y)) / len
}

/** Ramer–Douglas–Peucker simplification of an open polyline. */
function rdp(pts: Pt[], eps: number): Pt[] {
  if (pts.length < 3) return pts
  let maxD = 0, idx = 0
  for (let i = 1; i < pts.length - 1; i++) {
    const d = perpDist(pts[i], pts[0], pts[pts.length - 1])
    if (d > maxD) { maxD = d; idx = i }
  }
  if (maxD <= eps) return [pts[0], pts[pts.length - 1]]
  const left = rdp(pts.slice(0, idx + 1), eps)
  const right = rdp(pts.slice(idx), eps)
  return [...left.slice(0, -1), ...right]
}

/** Corners of a closed stroke: split at the point farthest from the start, simplify both halves. */
function closedCorners(pts: Pt[], eps: number): Pt[] {
  let far = 0, idx = 0
  pts.forEach((p, i) => { const d = dist(p, pts[0]); if (d > far) { far = d; idx = i } })
  const a = rdp(pts.slice(0, idx + 1), eps)
  const b = rdp([...pts.slice(idx), pts[0]], eps)
  let corners = [...a.slice(0, -1), ...b.slice(0, -1)]
  // Merge corners that ended up very close together.
  corners = corners.filter((p, i) => i === 0 || dist(p, corners[i - 1]) > eps * 1.5)
  if (corners.length > 2 && dist(corners[0], corners[corners.length - 1]) < eps * 1.5) corners.pop()
  // Drop near-straight "corners" (interior angle close to 180°).
  const keep: Pt[] = []
  for (let i = 0; i < corners.length; i++) {
    const prev = corners[(i - 1 + corners.length) % corners.length]
    const next = corners[(i + 1) % corners.length]
    if (perpDist(corners[i], prev, next) > eps * 0.9) keep.push(corners[i])
  }
  return keep.length >= 3 ? keep : corners
}

function polygonArea(pts: Pt[]): number {
  let a = 0
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length]
    a += p.x * q.y - q.x * p.y
  }
  return Math.abs(a) / 2
}

/** Mean deviation of the points from the ellipse inscribed in their bounding box (0 = perfect). */
function ellipseError(pts: Pt[], box: ReturnType<typeof bbox>): number {
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2
  const rx = Math.max(box.w / 2, 1), ry = Math.max(box.h / 2, 1)
  let err = 0
  for (const p of pts) err += Math.abs(Math.hypot((p.x - cx) / rx, (p.y - cy) / ry) - 1)
  return err / pts.length
}

export function recognize(raw: Pt[]): Shape {
  if (raw.length < 4) return { kind: 'freehand', points: raw }
  const pts = resample(raw)
  const box = bbox(pts)
  const diag = Math.hypot(box.w, box.h)
  const len = pathLength(pts)
  if (diag < 14) return { kind: 'freehand', points: raw }

  const ends = dist(pts[0], pts[pts.length - 1])

  // Nearly straight → line between the stroke's endpoints.
  if (ends / len > 0.93) return { kind: 'line', a: pts[0], b: pts[pts.length - 1] }

  // Open but not straight → keep it as drawn.
  const closed = ends < Math.max(len * 0.2, diag * 0.25)
  if (!closed) return { kind: 'freehand', points: raw }

  const eps = diag * 0.06
  const corners = closedCorners(pts, eps)
  const k = corners.length
  const ellErr = ellipseError(pts, box)
  const aspect = box.w / Math.max(box.h, 1)
  const squareish = aspect > 0.82 && aspect < 1.22

  if (k === 3) return { kind: 'triangle', points: corners }

  if (k === 4) {
    const fill = polygonArea(corners) / Math.max(box.w * box.h, 1)
    if (fill > 0.78) {
      if (squareish) {
        const s = (box.w + box.h) / 2
        return { kind: 'square', x: box.x + box.w / 2 - s / 2, y: box.y + box.h / 2 - s / 2, w: s, h: s }
      }
      return { kind: 'rectangle', ...box }
    }
  }

  if (ellErr < 0.13) {
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2
    if (squareish) {
      const r = (box.w + box.h) / 4
      return { kind: 'circle', cx, cy, rx: r, ry: r }
    }
    return { kind: 'ellipse', cx, cy, rx: box.w / 2, ry: box.h / 2 }
  }

  if (k >= 4 && k <= 8) return { kind: 'polygon', points: corners }
  return { kind: 'freehand', points: raw }
}

/** Smooth SVG path through freehand points (quadratic midpoints). */
export function smoothPath(pts: Pt[]): string {
  if (pts.length === 0) return ''
  if (pts.length < 3) return `M${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L')}`
  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2
    const my = (pts[i].y + pts[i + 1].y) / 2
    d += ` Q${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`
  }
  const last = pts[pts.length - 1]
  return d + ` L${last.x.toFixed(1)} ${last.y.toFixed(1)}`
}

/** A hand-drawn-looking sample stroke for a shape (deterministic wobble), used for the example. */
export function sampleStroke(kind: 'circle' | 'triangle' | 'rectangle' | 'line', cx: number, cy: number, size: number, seed = 1): Pt[] {
  let s = seed
  const rand = () => ((s = (s * 9301 + 49297) % 233280) / 233280 - 0.5)
  const wob = size * 0.035
  const out: Pt[] = []
  const jitter = (p: Pt) => ({ x: p.x + rand() * wob, y: p.y + rand() * wob })
  const along = (a: Pt, b: Pt, n: number) => {
    for (let i = 0; i < n; i++) out.push(jitter({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n }))
  }
  if (kind === 'circle') {
    for (let i = 0; i <= 48; i++) {
      const t = (i / 48) * Math.PI * 2.05 - Math.PI / 2
      out.push(jitter({ x: cx + Math.cos(t) * size * 0.5, y: cy + Math.sin(t) * size * 0.47 }))
    }
  } else if (kind === 'triangle') {
    const a = { x: cx, y: cy - size * 0.5 }, b = { x: cx + size * 0.55, y: cy + size * 0.42 }, c = { x: cx - size * 0.55, y: cy + size * 0.42 }
    along(a, b, 16); along(b, c, 16); along(c, a, 16); out.push(jitter(a))
  } else if (kind === 'rectangle') {
    const w = size * 0.75, h = size * 0.5
    const a = { x: cx - w, y: cy - h }, b = { x: cx + w, y: cy - h }, c = { x: cx + w, y: cy + h }, d = { x: cx - w, y: cy + h }
    along(a, b, 18); along(b, c, 12); along(c, d, 18); along(d, a, 12); out.push(jitter(a))
  } else {
    along({ x: cx - size * 0.6, y: cy + size * 0.2 }, { x: cx + size * 0.6, y: cy - size * 0.2 }, 24)
  }
  return out
}
