// Build public/og.jpg (1200×630 link-preview card) from og/og.html with headless Chrome.
//   npm run og               → writes public/og.jpg
//   npm run og -- out.jpg    → writes somewhere else
// Chrome screenshots PNG; macOS `sips` converts it to JPEG so it stays well under
// WhatsApp's ~300 KB preview limit.
// Set CHROME_PATH if Chrome/Chromium isn't in a standard location.
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve(import.meta.dirname, '..')
const source = resolve(root, 'og/og.html')
const output = resolve(process.argv[2] ?? resolve(root, 'public/og.jpg'))

const chrome = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean).find((p) => existsSync(p))
if (!chrome) {
  console.error('Chrome not found. Set CHROME_PATH to your Chrome/Chromium binary.')
  process.exit(1)
}

const png = join(tmpdir(), `og-${process.pid}.png`)
execFileSync(chrome, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--allow-file-access-from-files',
  '--window-size=1200,630',
  '--virtual-time-budget=5000', // let the web fonts load
  `--screenshot=${png}`,
  pathToFileURL(source).href,
], { stdio: 'ignore' })
execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '88', png, '--out', output], { stdio: 'ignore' })
rmSync(png)

console.log(`OG image written to ${output} (${Math.round(statSync(output).size / 1024)} KB)`)
