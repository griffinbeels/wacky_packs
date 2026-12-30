import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { reviewCollection, reviewPublicFiles, siteTemplate } from '../tools/public-files.mjs'

function setup(t) {
  const root = mkdtempSync(join(tmpdir(), 'album-public-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const site = join(root, 'site')
  for (const path of [...siteTemplate, 'binder.js', 'evidence.js', 'catalogue.js', 'art/puzzles/green.jpg']) {
    mkdirSync(dirname(join(site, path)), {recursive: true})
    writeFileSync(join(site, path), 'test')
  }
  const source = {previews: {green: {file: 'art/puzzles/green.jpg'}}}
  return {root, site, source, check: () => reviewPublicFiles(root, source)}
}

test('Only expected files and declared puzzle pictures belong on the website', t => {
  const {root, site, source, check} = setup(t)
  check()
  const stray = join(site, 'art', 'wacky-binder-2026-12-29.json')
  writeFileSync(stray, '{}')
  assert.throws(check, /Unexpected file or link in site\/art/)
  rmSync(stray)
  const hidden = join(site, 'art', '.DS_Store')
  writeFileSync(hidden, '')
  assert.throws(check, /hidden files/)
  rmSync(hidden)
  rmSync(join(site, 'binder.js'))
  assert.throws(check, /Missing site files: binder.js/)
  reviewPublicFiles(root, source, {building: true})
  source.previews.green.file = 'art/puzzles/unlisted.jpg'
  assert.throws(check, /collection\/previews.json/)
  source.previews = {}
  assert.throws(check, /Unexpected file or link in site\/art\/puzzles/)
})

test('The website cannot link to a folder of private originals', t => {
  const {root, site, check} = setup(t)
  const originals = join(root, 'originals')
  mkdirSync(originals)
  symlinkSync(originals, join(site, 'photos'), process.platform === 'win32' ? 'junction' : 'dir')
  assert.throws(check, /Unexpected file or link/)
})

test('Report the field to fix without echoing link contents or personal details', () => {
  const check = item => reviewCollection({market: {sources: {example: item}}})
  check({url: 'https://example.org/series?startdate=1973#art'})
  for (const item of [
    {private_key: 'PRIVATE_EXAMPLE'}, {path: 'file:///PRIVATE_EXAMPLE'},
    {url: 'https://PRIVATE_EXAMPLE@example.org/'},
    {url: 'A listing at https://example.org/auction?access_token=PRIVATE_EXAMPLE'},
    {url: 'https://example.org/photo?X-Amz-Signature=PRIVATE_EXAMPLE'},
    {url: 'https://example.org/item#id_token=PRIVATE_EXAMPLE'}
  ]) {
    assert.throws(() => check(item), error => {
      assert.match(error.message, /collection\/market.json.sources.example/)
      assert.doesNotMatch(error.message, /PRIVATE_EXAMPLE|example.org/)
      return true
    })
  }
})

test('Git ignores personal files and the public check catches a previously tracked backup', t => {
  const {root, check} = setup(t)
  // Use a disposable index even if a hook launched this test.
  const env = {PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, GIT_CONFIG_GLOBAL: join(root, 'empty.gitconfig')}
  const git = (...args) => spawnSync('git', args, {cwd: root, env, encoding: 'utf8', windowsHide: true})
  const init = git('init', '--quiet')
  if (init.error?.code === 'ENOENT') return t.skip('Git is optional for an offline copy.')
  assert.equal(init.status, 0, init.stderr)
  copyFileSync(new URL('../.gitignore', import.meta.url), join(root, '.gitignore'))
  const backup = 'wacky-binder-2026-12-29.json'
  for (const path of [backup, 'private/notes.txt', 'originals/one.jpg', 'page01.HEIC', 'scan.JPEG', 'screen.MOV', 'tour.mp4',
    'docs/rough-cut.mp4', 'private/wacky-packages-tour.mp4', 'test.webm', 'loop.gif',
    'cover.PNG', 'family.zip', '.env.local', '.npmrc', 'client.pem', 'credentials.json', '.codex/auth.json']) {
    assert.equal(git('check-ignore', '--quiet', '--', path).status, 0, path)
  }
  for (const path of ['docs/wacky-packages-tour.mp4', 'site/photos/7001-2.webp', 'site/photos/t/7001-2.webp', 'site/art/puzzles/green.jpg']) {
    assert.equal(git('check-ignore', '--quiet', '--', path).status, 1, path)
  }
  writeFileSync(join(root, backup), '{}')
  check()
  // Simulate a backup tracked before the project added its ignore rules.
  rmSync(join(root, '.gitignore'))
  assert.equal(git('add', '--', backup).status, 0)
  copyFileSync(new URL('../.gitignore', import.meta.url), join(root, '.gitignore'))
  assert.throws(check, /Git tracks files excluded/)
})
