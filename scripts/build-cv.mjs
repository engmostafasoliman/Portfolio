// Build public/cv.pdf from cv/cv.html with headless Chrome.
//   npm run cv                → writes public/cv.pdf
//   npm run cv -- out.pdf     → writes somewhere else (e.g. to preview first)
// Set CHROME_PATH if Chrome/Chromium isn't in a standard location.
import { execFileSync } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve(import.meta.dirname, '..')
const source = resolve(root, 'cv/cv.html')
const output = resolve(process.argv[2] ?? resolve(root, 'public/cv.pdf'))

const candidates = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean)
const chrome = candidates.find((p) => existsSync(p))
if (!chrome) {
  console.error('Chrome not found. Set CHROME_PATH to your Chrome/Chromium binary.')
  process.exit(1)
}

execFileSync(chrome, [
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  '--run-all-compositor-stages-before-draw',
  '--virtual-time-budget=5000', // let the web font load before printing
  `--print-to-pdf=${output}`,
  pathToFileURL(source).href,
], { stdio: 'ignore' })

console.log(`CV written to ${output} (${Math.round(statSync(output).size / 1024)} KB)`)
