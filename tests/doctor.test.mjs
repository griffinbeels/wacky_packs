import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('Setup can read a portable album offline before installing any tools', t => {
  const dir = mkdtempSync(join(tmpdir(), 'album-doctor-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  mkdirSync(join(dir, 'tools'))
  for (const name of ['doctor.mjs', 'browser.mjs', 'catalogue.mjs']) {
    copyFileSync(new URL('../tools/' + name, import.meta.url), join(dir, 'tools', name))
  }
  mkdirSync(join(dir, 'collection'))
  const source = {
    album: { schema: 1, id: 'test', owner: 'PrivateName', aliases: ['PrivateName'], question: '?', extras: [], cover: [] },
    frames: { version: 1, pages: { 1: { slots: [[], []] } } },
    stickers: { '1-1': { name: 'PrivateTitle', back: '1-2' } },
    wants: { another: { name: 'Another' } },
    market: { currency: 'USD', sources: {}, stickers: {}, pieces: {}, puzzles: {} },
    series: {}, puzzles: {}, previews: {}, unplaced: {}
  }
  for (const [name, records] of Object.entries(source)) {
    writeFileSync(join(dir, 'collection', name + '.json'), JSON.stringify(records))
  }
  function run(status, ...args) {
    const result = spawnSync(process.execPath, [join(dir, 'tools/doctor.mjs'), ...args], { encoding: 'utf8', windowsHide: true })
    assert.equal(result.status, status, result.stderr)
    assert.equal(result.stderr, '')
    assert.doesNotMatch(result.stdout, /PrivateName|PrivateTitle|album-doctor-/)
    return result.stdout
  }
  const files = () => readdirSync(dir, { recursive: true })
  const before = files()
  const report = JSON.parse(run(0, '--json'))
  assert.equal(report.mode, 'portable')
  assert.equal(report.ok, true)
  assert.deepEqual(report.collection, { pages: 1, cards: 1, entries: 2 })
  assert.equal(report.tools.esbuild, false)
  assert.equal(report.tools.playwright, false)
  assert.equal(report.tools.sharp, false)
  assert.match(run(0), /npm ci/)
  assert.deepEqual(files(), before)

  writeFileSync(join(dir, 'collection/album.json'), 'PrivateName')
  const invalid = JSON.parse(run(1, '--json'))
  assert.equal(invalid.ok, false)
  assert.equal(invalid.collection, null)
  assert.match(invalid.errors[0], /docs\/data\.md/)
  assert.match(run(2, '--invalid'), /Usage|Use node/)
})
