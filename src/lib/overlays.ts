// ── Overlay events ───────────────────────────────────────────────────────────
// The ⌘K palette and the 60-second summary are lazy-loaded (see App.tsx), so
// buttons elsewhere open them through window events instead of importing the
// components. Each overlay listens for its event once it has mounted.
export const OPEN_PALETTE = 'portfolio:open-palette'
export const OPEN_SUMMARY = 'portfolio:open-summary'

export const openPalette = () => window.dispatchEvent(new Event(OPEN_PALETTE))
export const openSummary = () => window.dispatchEvent(new Event(OPEN_SUMMARY))
