// ── Case-study links ─────────────────────────────────────────────────────────
// Case studies live at `?case=<project id>` on the same page (App.tsx swaps the
// home sections for <CaseStudy>). These helpers build links that keep the
// current language (?lang=ar) and drop the hash.
export const CASE_PARAM = 'case'

export function caseHref(id: string): string {
  const url = new URL(window.location.href)
  url.searchParams.set(CASE_PARAM, id)
  url.hash = ''
  return url.pathname + url.search
}

/** Home page link (no case), optionally to a section hash such as '#projects'. */
export function homeHref(hash = ''): string {
  const url = new URL(window.location.href)
  url.searchParams.delete(CASE_PARAM)
  return url.pathname + url.search + hash
}

export const currentCaseId = () => new URLSearchParams(window.location.search).get(CASE_PARAM)
