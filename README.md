# Mostafa Soliman — Portfolio

Personal portfolio of **Mostafa Soliman**, Software Engineer (Flutter & AI-assisted full-stack MERN), based in Abu Dhabi, UAE.

**Live:** https://engmostafasoliman.github.io/Portfolio/ · Arabic: [`?lang=ar`](https://engmostafasoliman.github.io/Portfolio/?lang=ar)

## Stack

- **Vite + React 18 + TypeScript** (strict mode)
- **Tailwind CSS** (class-based light/dark mode, logical properties for RTL)
- **Framer Motion** for reduced-motion-aware animations
- English / Arabic (RTL) with a `?lang=ar` URL per language
- Deployed to **GitHub Pages** via GitHub Actions (`.github/workflows/deploy.yml`, lint → build → deploy)

## Editing content

Content lives in typed data files; components read from these:

| File | Contents |
| --- | --- |
| `src/data/profile.ts` | Name, role, tagline, about, email, WhatsApp, links, CV path |
| `src/data/projects.ts` | Mobile apps (`Project[]`), with Arabic text in `ar` |
| `src/data/caseStudies.ts` | Long-form case studies, shown at `?case=<project id>` (also add the id to `caseStudyIds.ts`) |
| `src/data/code.ts` | Real source excerpts for the "Code" tab in Projects |
| `src/data/webWork.ts` | Websites, with full-page screenshots in `public/images/web/` |
| `src/data/experience.ts` | Work history (shown as a version history), with release tags |
| `src/data/skills.ts` | Skill groups (the "Cards" view) |
| `src/data/pubspec.ts` | The `pubspec.yaml` skills view; the career start date drives the auto-updating experience numbers |
| `src/i18n/strings.ts` | All interface text, English and Arabic |

Images go in `public/images/` (WebP, sized to how they're displayed).

## Generated files

```bash
npm run cv   # cv/cv.html → public/cv.pdf (headless Chrome)
npm run og   # og/og.html → public/og.jpg, the 1200×630 link-preview card
```

## Develop

```bash
npm install
npm run dev        # local dev server
npm run typecheck  # strict TypeScript check
npm run lint       # ESLint
npm run build      # tsc --noEmit + vite build → dist/
npm run preview    # preview the production build
```

## Deploy

Pushing to `main` runs the workflow: lint, `npm run build`, then publish `dist/` to GitHub Pages.
The base path is `/Portfolio/` (set in `vite.config.ts`); update it if the repository is renamed.
