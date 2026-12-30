// Build a separate album from the public references, with no inherited pockets.
import { blankCollection } from './blank-collection.mjs'
import {
  copyFileSync, existsSync, lstatSync, mkdirSync, readFileSync,
  realpathSync, writeFileSync
} from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assemble, readCollection, writeCatalogue } from './catalogue.mjs'
import { normalize } from '../src/model.js'
import { reviewCollection, siteTemplate } from './public-files.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = file => readFileSync(join(root, file), 'utf8')
const json = value => JSON.stringify(value, null, 2) + '\n'

function publicFiles() {
  // Never copy the whole site, tools, docs or checkout. A local copy can contain
  // originals, proof sheets, production settings or an installed photo library.
  return [
    '.gitignore', 'LICENSE', 'package-lock.json', 'AGENTS.md', 'CLAUDE.md', 'CONTRIBUTING.md', 'SECURITY.md',
    ...siteTemplate.map(name => 'site/' + name), 'site/binder.js',
    'docs/photos.md', 'docs/updating-prices.md',
    'docs/new-album.md', 'docs/data.md', 'docs/artwork.md', 'docs/puzzle-art.md', 'docs/glossary.md',
    'src/album.js', 'src/app.js', 'src/card.js', 'src/collection.js', 'src/dialogs.js',
    'src/evidence.js', 'src/interactions.js', 'src/layout.js', 'src/model.js', 'src/profile.js',
    'src/settings.js', 'src/tilt.js', 'src/turn.js', 'src/ui.js', 'src/welcome.js',
    'tools/browser.mjs', 'tools/doctor.mjs', 'tools/check-public.mjs', 'tools/public-files.mjs',
    'tools/blank-collection.mjs', 'tools/build.mjs', 'tools/catalogue.mjs', 'tools/serve.mjs', 'tools/new-album.mjs',
    'tools/smoke.mjs', 'tools/publish.mjs', 'tools/market/check.mjs', 'tools/reference/check.mjs',
    'tools/photos/package.json', 'tools/photos/package-lock.json', 'tools/photos/check.mjs',
    'tools/photos/import.mjs', 'tools/photos/frames.mjs', 'tools/photos/geometry.mjs',
    'tools/photos/geometry.test.mjs', 'tests/starter.test.mjs', 'tests/portable.test.mjs',
    'tests/doctor.test.mjs', 'tests/public-files.test.mjs'
  ]
}

function create(target, owner) {
  if (!target?.trim() || !owner || !normalize(owner) || owner.length > 36 || /[\p{Cc}\p{Zl}\p{Zp}]/u.test(owner)) {
    throw Error('Use node tools/new-album.mjs <new-folder> "<name>" with a name of 1–36 characters.')
  }
  const parent = dirname(resolve(target))
  if (!existsSync(parent) || !lstatSync(realpathSync(parent)).isDirectory()) {
    throw Error('Choose an existing parent folder and a new album folder inside it.')
  }
  const destination = join(realpathSync(parent), basename(resolve(target)))
  if (existsSync(destination)) throw Error('Choose a new folder. This one already exists.')
  const inside = relative(root, destination)
  if (!inside.startsWith('..' + sep) && !inside.startsWith('private' + sep) && !isAbsolute(inside)) {
    throw Error('Choose a sibling folder outside this project, such as ../family-album.')
  }
  const collection = blankCollection(readCollection(root), owner)
  reviewCollection(collection)
  const checked = assemble(collection)
  const files = publicFiles()
  for (const art of Object.values(checked.data.previews)) files.push('site/' + art.file)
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
  mkdirSync(join(destination, 'originals'))
  mkdirSync(join(destination, 'private'))
  for (const [key, value] of Object.entries(collection)) write('collection/' + key + '.json', json(value))
  writeCatalogue(join(destination, 'site'), checked)

  const pkg = JSON.parse(read('package.json'))
  pkg.description = 'A personal, self-hosted Wacky Packages album'
  write('package.json', json(pkg))
  write('README.md', [
    '# Your Wacky Packages album', '',
    'Open [the binder](site/index.html) in a browser. Keep the rest of the site folder beside it.',
    'If this copy was made for a different person, [make a project for your name](docs/new-album.md#create-a-project-for-another-collector).',
    'Open [the first photo guide](docs/new-album.md#give-the-new-folder-to-your-agent) to add your collection.',
    'Put JPEG, PNG or WebP originals in `originals/`. Keep proofs and notes in `private/`.', '',
    '## Give this to your coding agent', '',
    '> Work in this folder. Read AGENTS.md and run `node tools/doctor.mjs --json`. This is already my own album. Follow docs/new-album.md from the photo step. Keep the original pictures and notes private. Show me the first page and any uncertain identifications. Keep the project local until I ask to publish.', '',
    '## Local commands', '',
    'Use Node.js 22.12 or newer. Run `npm start` to preview. Install the editing tools with `npm ci`.',
    'For photo imports also run `npm ci --prefix tools/photos`. Run `npm run check` with Chrome installed.', '',
    'A browser saves counts on that device. Download a backup before changing devices.',
    'The [MIT license](LICENSE) covers original code only. See [what it covers](site/LICENSE.txt) and [artwork credits](docs/artwork.md).', '',
    'This folder has no Git history or remote. See [publishing options](CONTRIBUTING.md#publishing) and [privacy](SECURITY.md) before sharing.', ''
  ].join('\n'))
  console.log('Created ' + destination + '\nOpen ' + join(destination, 'site/index.html'))
}

try {
  const [target, owner, ...extra] = process.argv.slice(2)
  if (extra.length) throw Error('Use quotes around a name that contains spaces.')
  create(target, owner?.trim())
} catch (error) {
  console.error(error instanceof SyntaxError ? 'Check the JSON in collection/ and package.json.' : error.message)
  process.exitCode = 1
}
