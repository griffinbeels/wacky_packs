import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assemble, readCollection } from '../tools/catalogue.mjs'
import { eligible, indexAlbum, summarize } from '../src/model.js'
import { makeProfile } from '../src/profile.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = path => readFileSync(path, 'utf8')
const run = (dir, ...args) => spawnSync(process.execPath, args, { cwd: dir, encoding: 'utf8', windowsHide: true })
const newAlbum = (dir, target, owner) => run(dir, 'tools/new-album.mjs', target, owner)

test('A new project starts empty, opens offline and can be copied again', t => {
  const folder = join(root, 'private')
  mkdirSync(folder, { recursive: true })
  const scratch = mkdtempSync(join(folder, 'starter-test-'))
  t.after(() => rmSync(scratch, { recursive: true, force: true }))
  const owner = 'Zoë Lee'
  const draft = join(scratch, 'new album')
  const initial = readCollection(root)
  const created = newAlbum(root, draft, owner)
  assert.equal(created.status, 0, created.stderr)
  const output = readCollection(draft)
  assert.notEqual(output.album.id, initial.album.id)
  assert.equal(output.album.owner, owner)
  assert.equal(eligible('ZOE Lee', output.album), true)
  assert.deepEqual(output.album.aliases, [owner])
  assert.match(output.album.question, /Zoë Lee/)
  assert.deepEqual(output.album.cover, [])
  assert.deepEqual(output.album.extras, [])
  assert.deepEqual(output.frames.pages, {})
  assert.deepEqual(output.stickers, {})
  assert.deepEqual(output.unplaced, {})
  assert.deepEqual(output.series, initial.series)
  assert.deepEqual(output.previews, initial.previews)
  for (const image of Object.values(output.previews)) {
    assert(existsSync(join(draft, 'site', image.file)), 'Missing offline picture ' + image.file)
  }
  assert.deepEqual(output.album.stickersWithPuzzles, initial.album.stickersWithPuzzles)
  const wanted = Object.values(output.wants)
  assert.equal(wanted.length, Object.keys(initial.wants).length + Object.keys(initial.stickers).length)
  assert(wanted.every(s => !s.note && !s.variant && !s.rotate && !s.confidence && !s.extraCopies))
  for (const name of ['wants', 'stickers', 'pieces']) {
    const keys = Object.keys(name === 'wants' ? output.wants : output.market[name])
    assert(keys.every(id => !/^\d+-\d+$/.test(id)), 'A photo ID was kept in ' + name)
  }
  for (const [id, board] of Object.entries(output.puzzles)) {
    assert.equal(board.story, initial.puzzles[id].story)
    assert.deepEqual(board.pieces, {})
    assert(!board.unplaced && !board.note)
    assert(!output.market.pieces[id + '-0'])
  }
  const script = read(join(draft, 'site/catalogue.js'))
  const data = JSON.parse(script.split('window.WACKY_DATA=')[1].trim().slice(0, -1))
  const model = indexAlbum(data)
  for (const person of [makeProfile(owner, true), makeProfile('River')]) {
    const total = summarize(model, person)
    assert.deepEqual([total.n, total.cost, total.complete], [0, 0, 0])
  }
  for (const path of ['.git', '.tasks', 'node_modules', 'tests/album.test.mjs', 'tools/smoke-fixture.mjs', 'docs/wacky-packages-tour.mp4']) {
    assert(!existsSync(join(draft, path)), path + ' leaked into the project')
  }
  for (const dir of ['originals', 'private']) assert.deepEqual(readdirSync(join(draft, dir)), [])
  assert.match(read(join(draft, 'README.md')), /Give this to your coding agent/)
  const license = read(join(root, 'LICENSE')).trim()
  assert.match(license, /original software code only/)
  assert.equal(read(join(draft, 'LICENSE')).trim(), license)
  const notice = read(join(draft, 'site/LICENSE.txt'))
  assert(notice.trimEnd().endsWith(license))
  assert.match(notice, /only to the original software code/)
  const setup = run(draft, 'tools/doctor.mjs', '--json')
  assert.equal(setup.status, 0, setup.stderr)
  const report = JSON.parse(setup.stdout)
  assert.equal(report.mode, 'portable')
  assert.equal(report.collection.cards, 0)
  const dry = run(draft, 'tools/publish.mjs', '--site-only', '--dry-run')
  assert.equal(dry.status, 1)
  assert.match(dry.stderr, /no Git history/)
  assert.doesNotMatch(dry.stderr, /\n +at /)
  assert.deepEqual(readdirSync(join(draft, 'site/photos')), ['t'])
  assert.deepEqual(readdirSync(join(draft, 'site/photos/t')), [])
  for (const file of ['site/index.html', 'site/binder.js', 'site/evidence.js', 'tools/photos/import.mjs', 'docs/new-album.md', 'docs/updating-prices.md']) {
    assert(read(join(draft, file)).length > 0)
  }
  for (const args of [['tools/market/check.mjs'], ['tools/reference/check.mjs'], ['tools/check-public.mjs']]) {
    const verified = run(draft, ...args)
    assert.equal(verified.status, 0, verified.stderr)
  }

  // The public files can still contain a removed personal note or an old sales URL.
  // Detect both stale outputs without printing anything from either script.
  for (const file of ['catalogue.js', 'evidence.js']) {
    const path = join(draft, 'site', file)
    const current = read(path)
    writeFileSync(path, current + '// PRIVATE_EXAMPLE')
    const stale = run(draft, 'tools/check-public.mjs')
    assert.equal(stale.status, 1)
    assert.match(stale.stderr, /npm run build/)
    assert.doesNotMatch(stale.stderr, /PRIVATE_EXAMPLE/)
    writeFileSync(path, current)
  }

  // Follow the guide for one photographed design. Ownership changes without
  // breaking a reference ID or copying this family's note to another project.
  const [id, design] = Object.entries(output.wants)[0]
  const photo = '7001-1'
  delete output.wants[id]
  output.stickers[photo] = { ...design, id, note: 'Personal memory for one copy.', confidence: 'confirmed' }
  output.frames.pages['7001'] = { file: 'one.jpg', slots: [[0,0, 250,0, 250,350, 0,350]] }
  const updated = indexAlbum(assemble(output).data)
  assert.equal(updated.byPhoto.get(photo).id, id)
  assert.equal(summarize(updated, makeProfile(owner, true)).n, 1)
  for (const name of ['frames', 'wants', 'stickers']) {
    writeFileSync(join(draft, 'collection', name + '.json'), JSON.stringify(output[name]))
  }
  const next = join(scratch, 'another')
  const repeated = newAlbum(draft, next, '明子')
  assert.equal(repeated.status, 0, repeated.stderr)
  const second = readCollection(next)
  assert.equal(eligible('明子', second.album), true)
  assert.notEqual(second.album.id, output.album.id)
  assert.deepEqual(second.wants[id], design)
  assert.deepEqual(second.stickers, {})
  assert(!read(join(next, 'site/catalogue.js')).includes('Personal memory for one copy.'))

  const empty = join(scratch, 'empty')
  mkdirSync(empty)
  assert.match(newAlbum(root, empty, 'Lee').stderr, /already exists/)
  assert.deepEqual(readdirSync(empty), [])
  const missing = join(scratch, 'missing')
  assert.match(newAlbum(root, join(missing, 'child'), 'Lee').stderr, /existing parent/)
  assert(!existsSync(missing))
  const nested = join(draft, 'site', 'new')
  assert.match(newAlbum(draft, nested, 'Lee').stderr, /outside this project/)
  assert(!existsSync(nested))
  const existing = newAlbum(root, draft, 'Another person')
  assert.notEqual(existing.status, 0)
  assert.match(existing.stderr, /already exists/)
  assert.deepEqual(readCollection(draft).stickers, output.stickers)
  for (const name of ['', '    ', '---', 'a'.repeat(37)]) {
    const target = join(scratch, 'invalid')
    assert.notEqual(newAlbum(root, target, name).status, 0)
    assert(!existsSync(target))
  }
})
