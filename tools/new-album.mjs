// Build a separate album from the public references, with no inherited pockets.
import { randomUUID } from 'node:crypto'
import {
  copyFileSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync,
  realpathSync, writeFileSync
} from 'node:fs'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assemble, readCollection, writeCatalogue } from './catalogue.mjs'
import { normalize } from '../src/model.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = file => readFileSync(join(root, file), 'utf8')
const json = value => JSON.stringify(value, null, 2) + '\n'

// These original sales were selected to match damage or a particular die cut.
// A new collector needs to inspect their own copy before a price can be assigned.
const specialCopies = new Set([
  'wb1-kook-aid', 'os1-weakies', 'os2-nertz', 'os5-cram',
  'os10-ruden-s', 'os10-diet-frite', 'os10-nutt-s-apple-sauce'
])

function designID(card) {
  const name = card.name.normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  if (!name) throw Error('Assign an explicit design ID to ' + card.name)
  return card.series + '-' + name
}

function blankCollection(source, owner) {
  const { series, album: base, market: prices } = source
  const album = {
    schema: 1, id: 'album-' + randomUUID(), owner, aliases: [owner],
    question: 'Is this your binder, ' + owner + '?', dedication: 'For ' + owner + '.',
    cover: [], extras: [], checklistSource: base.checklistSource,
    printingSource: base.printingSource, stickersWithPuzzles: base.stickersWithPuzzles
  }
  const wants = {}
  const market = {
    asOf: prices.asOf, currency: prices.currency, sources: {},
    stickers: {}, pieces: {}, puzzles: {}
  }
  for (const id of Object.keys(series)) {
    if (prices.stickers[id]) market.stickers[id] = prices.stickers[id]
  }

  // Stable reference IDs let a title move between the checklist and a photograph.
  // Only the original edition has reviewed reference sales under its photo IDs.
  for (const [key, card] of [...Object.entries(source.wants), ...Object.entries(source.stickers)]) {
    const photographed = Object.hasOwn(source.stickers, key)
    const id = photographed ? card.id || designID(card) : key
    if (Object.hasOwn(wants, id) || /^\d+-\d+$/.test(id)) {
      throw Error('Give each design a unique ID separate from its photo number. Check ' + id)
    }
    const { name, series, number, product, rarity, sources } = card
    wants[id] = { name, series, number, product, sources }
    if (rarity && rarity !== 'Print unknown') wants[id].rarity = rarity
    const common = prices.stickers[id]
    if (common) {
      market.stickers[id] = common
    } else if (base.id === 'wacky-packs' && photographed) {
      const quote = prices.stickers[key]
      if (!quote) continue
      market.stickers[id] = quote.usd == null || specialCopies.has(id)
        ? { usd: null, source: quote.source, note: 'Check the edition and condition before choosing a matching sale.' }
        : quote
    }
  }

  const puzzles = {}
  for (const [id, board] of Object.entries(source.puzzles)) {
    const { name, series, product, wide, story, url, reference } = board
    puzzles[id] = { name, series, product, wide, story, url, reference, pieces: {} }
    if (prices.puzzles[id]) market.puzzles[id] = prices.puzzles[id]
    // Position zero belongs to a particular checklist with hidden artwork.
    for (let i = 0; i <= 9; i++) {
      const key = i ? id + '-' + i : id
      if (prices.pieces[key]) market.pieces[key] = prices.pieces[key]
    }
  }
  for (const table of [market.stickers, market.pieces, market.puzzles]) {
    for (const quote of Object.values(table)) {
      if (quote.source) market.sources[quote.source] = prices.sources[quote.source]
    }
  }
  return {
    album, frames: { version: 1, previewWidth: 900, pages: {} },
    series, wants, stickers: {}, puzzles, unplaced: {}, market
  }
}

function publicFiles() {
  // Never copy the whole site, tools, docs or checkout. A local copy can contain
  // originals, proof sheets, production settings or an installed photo library.
  const files = [
    '.gitignore', 'package-lock.json', 'site/index.html', 'site/.nojekyll',
    'site/art/doodles.svg', 'site/art/icon.webp', 'site/art/wacky-packages.png',
    'site/art/worm.webp', 'site/fonts/OFL.txt', 'site/binder.js',
    'docs/new-album.md', 'docs/data.md', 'docs/artwork.md',
    'tools/build.mjs', 'tools/catalogue.mjs', 'tools/serve.mjs', 'tools/new-album.mjs', 'tools/smoke.mjs',
    'tools/market/check.mjs', 'tools/reference/check.mjs', 'tools/photos/package.json',
    'tools/photos/package-lock.json', 'tools/photos/check.mjs', 'tools/photos/import.mjs',
    'tools/photos/frames.mjs', 'tools/photos/geometry.mjs', 'tools/photos/geometry.test.mjs',
    'tests/starter.test.mjs', 'tests/portable.test.mjs'
  ]
  for (const [folder, extension] of [['src', '.js'], ['site/css', '.css']]) {
    for (const name of readdirSync(join(root, folder))) {
      if (name.endsWith(extension)) files.push(folder + '/' + name)
    }
  }
  for (const file of [
    'AGENTS.md', 'CLAUDE.md', 'docs/glossary.md',
    'tools/publish.mjs', 'site/fonts/bangers.woff2'
  ]) {
    if (existsSync(join(root, file))) files.push(file)
  }
  return files
}

function create(target, owner) {
  if (!target?.trim() || !owner || !normalize(owner) || owner.length > 36 || /[\p{Cc}\p{Zl}\p{Zp}]/u.test(owner)) {
    throw Error('Use node tools/new-album.mjs <new-folder> "<name>" with a name of 1–36 characters.')
  }
  const destination = join(realpathSync(dirname(resolve(target))), basename(resolve(target)))
  const site = join(root, 'site')
  if (destination.startsWith(site + sep)) throw Error('Choose a folder outside the published site.')
  if (existsSync(destination)) throw Error('Choose a new folder. This one already exists.')
  const collection = blankCollection(readCollection(root), owner)
  const checked = assemble(collection)
  const files = publicFiles()
  const photos = read('docs/photos.md').split('## Notes on this album')[0]
    .replace('The site already has its card pictures. ', '')
  const priceGuide = read('docs/market.md').split('## Updating prices')[1]?.split('\n## ')[0]
  if (!priceGuide) throw Error('Missing the Updating prices section in docs/market.md.')
  for (const path of files) {
    if (!lstatSync(join(root, path)).isFile()) throw Error('Expected a regular project file at ' + path)
  }

  // Nonrecursive mkdir refuses to overwrite even an empty folder.
  mkdirSync(destination)
  const write = (path, body) => writeFileSync(join(destination, path), body, { flag: 'wx' })
  for (const path of files) {
    mkdirSync(join(destination, dirname(path)), { recursive: true })
    copyFileSync(join(root, path), join(destination, path))
  }
  mkdirSync(join(destination, 'site/photos/t'), { recursive: true })
  mkdirSync(join(destination, 'collection'))
  for (const [key, value] of Object.entries(collection)) write('collection/' + key + '.json', json(value))
  writeCatalogue(join(destination, 'site'), checked)

  const pkg = JSON.parse(read('package.json'))
  pkg.description = 'A personal, self-hosted Wacky Packages album'
  write('package.json', json(pkg))
  write('docs/photos.md', photos.trimEnd() + '\n')
  write('docs/market.md', '# Market records\n\n## Updating prices' + priceGuide.trimEnd() + '\n')
  write('README.md', '# Wacky Packages\n\nOpen [the album](site/index.html) in your browser. ' +
    'Your counts stay on this device.\n\n[Add your own pictures](docs/new-album.md) or ask ' +
    'your agent to follow that guide. Publish only the contents of `site/` when ready.\n')
  console.log('Created ' + destination + '\nOpen ' + join(destination, 'site/index.html'))
}

try {
  const [target, owner, ...extra] = process.argv.slice(2)
  if (extra.length) throw Error('Use quotes around a name that contains spaces.')
  create(target, owner?.trim())
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
