// ── Localised content hooks ──────────────────────────────────────────────────
// Return the data files' content in the active language: English as written,
// or with each item's `ar` fields laid over it when the site is in Arabic.
// Ids, links, images and tech tags are shared by both languages.
import { useMemo } from 'react'
import { useLang } from './lang'
import { profile, type Profile } from '@/data/profile'
import { projects, type Project } from '@/data/projects'
import { experience, type Experience } from '@/data/experience'
import { webWork, type WebProject } from '@/data/webWork'
import { skills, type SkillGroup } from '@/data/skills'

export function useProfile(): Profile {
  const { lang } = useLang()
  return useMemo(() => (lang === 'ar' ? { ...profile, ...profile.ar } : profile), [lang])
}

export function useProjects(): Project[] {
  const { lang } = useLang()
  return useMemo(() => (lang === 'ar' ? projects.map((p) => ({ ...p, ...p.ar })) : projects), [lang])
}

export function useExperience(): Experience[] {
  const { lang } = useLang()
  return useMemo(() => (lang === 'ar' ? experience.map((e) => ({ ...e, ...e.ar })) : experience), [lang])
}

export function useWebWork(): WebProject[] {
  const { lang } = useLang()
  return useMemo(() => (lang === 'ar' ? webWork.map((w) => ({ ...w, ...w.ar })) : webWork), [lang])
}

export function useSkills(): SkillGroup[] {
  const { lang } = useLang()
  return useMemo(
    () =>
      lang === 'ar'
        ? skills.map((g) => ({ ...g, category: g.ar?.category ?? g.category, items: g.ar?.items ?? g.items }))
        : skills,
    [lang],
  )
}
