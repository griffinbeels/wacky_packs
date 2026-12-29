// A read-only first step. No package installation, browser launch or network access.
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { findChrome } from './browser.mjs'
import { assemble, readCollection } from './catalogue.mjs'

const args = process.argv.slice(2)
const json = args.includes('--json')
if (args.length > 1 || (args.length && !json)) {
  const usage = 'Use node tools/doctor.mjs [--json].'
  console.log(json ? JSON.stringify({ ok: false, errors: [usage] }) : usage)
  process.exit(2)
}

const root = fileURLToPath(new URL('../', import.meta.url))
const has = path => existsSync(join(root, path))
const mode = has('tools/smoke-fixture.mjs') ? 'sample' : 'portable'
const node = process.versions.node
const [major, minor] = node.split('.').map(Number)
const errors = []
if (major < 22 || (major === 22 && minor < 12)) errors.push('Use Node.js 22.12 or newer.')

// A parent checkout can supply modules by accident. Check this folder only.
const esbuild = has('node_modules/esbuild/package.json')
const sharp = has('tools/photos/node_modules/sharp/package.json')
let chromium
if (has('node_modules/playwright-core/package.json')) {
  try { ({ chromium } = await import('playwright-core')) } catch { /* Recommend npm ci below. */ }
}
const tools = { esbuild, playwright: Boolean(chromium), chrome: Boolean(findChrome(chromium)), sharp }

let collection = null
try {
  const { data } = assemble(readCollection(root))
  collection = {
    pages: data.pages.length,
    cards: data.cards.reduce((n, card) => n + card.copies.length, 0),
    entries: data.cards.length
  }
} catch {
  // A parser or assertion can include private contents in its message.
  errors.push('Check the collection JSON, photo IDs and references against docs/data.md.')
}

const next = []
if (!esbuild || !tools.playwright) next.push('Install the project tools with npm ci.')
if (!tools.chrome) next.push('For browser tests, install Chrome or set CHROME_PATH.')
if (!sharp) next.push('Only for photo imports, run npm ci --prefix tools/photos.')
if (collection) {
  if (mode === 'sample') next.push('For another family, start with docs/new-album.md.')
  else if (!collection.pages) next.push('To add the first picture, follow docs/photos.md.')
  next.push('Preview with npm start.')
  next.push(tools.chrome ? 'Use npm run check for all checks.' : 'Use npm run check:core without a browser.')
}

const ok = errors.length === 0
if (json) {
  console.log(JSON.stringify({ ok, mode, node, tools, collection, errors, next }))
} else {
  console.log('Node.js', node, '·', mode, 'album')
  if (collection) console.log('Pages', collection.pages, '· Physical cards', collection.cards, '· Catalogue entries', collection.entries)
  for (const [name, found] of Object.entries(tools)) console.log(name, found ? 'found' : 'missing')
  for (const line of [...errors, ...next]) console.log(line)
}
if (!ok) process.exitCode = 1
