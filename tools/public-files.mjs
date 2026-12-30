// Share the same public site allowlist between a starter and a release.
// Never infer public assets from everything someone left in their working folder.
import { existsSync, lstatSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'

export const siteTemplate = [
  '.nojekyll', 'index.html', 'LICENSE.txt', 'fonts/OFL.txt',
  'art/doodles.svg', 'art/icon.webp', 'art/wacky-packages.png', 'art/worm.webp',
  'css/font.css', 'css/base.css', 'css/album.css', 'css/catalogue.css',
  'css/collection.css', 'css/desktop.css', 'css/inspect.css', 'css/turn.css'
]
const generated = ['binder.js', 'catalogue.js', 'evidence.js']

// Avoid echoing private URLs, local paths or matched values, including on failure.
function reviewData(value, location) {
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const label = key.replace(/[-_]/g, '').toLowerCase()
      if (privateFields.has(label)) throw Error('Remove a private field from ' + location)
      reviewData(child, location + '.' + key)
    }
  } else if (typeof value === 'string') {
    if (/^(file:|\/Users\/|\/home\/|[a-z]:[\\/])/i.test(value)) {
      throw Error('Remove a local path from ' + location)
    }
    for (const [url] of value.matchAll(/https?:\/\/[^\s"<>]+/gi)) {
      let link
      try { link = new URL(url) } catch { throw Error('Check the link at ' + location) }
      const params = [...link.searchParams.keys(), ...new URLSearchParams(link.hash.slice(1)).keys()]
      if (link.username || link.password ||
          params.some(key => privateFields.has(key.replace(/[-_]/g, '').toLowerCase()))) {
        throw Error('Use a public link without sign-in details at ' + location)
      }
    }
  }
}
const privateFields = new Set([
  'password', 'passwd', 'apikey', 'token', 'secret', 'authorization', 'accesstoken',
  'refreshtoken', 'idtoken', 'clientsecret', 'privatekey', 'signature', 'xamzsignature',
  'xgoogsignature', 'xamzcredential', 'xamzsecuritytoken'
])

function reviewIndex(root) {
  // A downloaded starter may be inside a different Git checkout.
  if (!existsSync(join(root, '.git'))) return
  const git = spawnSync('git', ['ls-files', '--cached', '--ignored', '--exclude-from=.gitignore', '-z'],
    {cwd: root, windowsHide: true})
  if (git.status !== 0) throw Error('Could not check tracked paths. Run Git in the project folder.')
  if (git.stdout.length) {
    throw Error('Git tracks files excluded by .gitignore. Review git ls-files -ci --exclude-from=.gitignore before sharing.')
  }
}

export function reviewCollection(source) {
  for (const [name, data] of Object.entries(source)) reviewData(data, 'collection/' + name + '.json')
}

export function reviewPublicFiles(root, source, {building = false} = {}) {
  reviewIndex(root)
  reviewCollection(source)

  const expected = new Set(siteTemplate)
  for (const [id, art] of Object.entries(source.previews)) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(id) || art?.file !== 'art/puzzles/' + id + '.jpg') {
      throw Error('Check the puzzle names and file paths in collection/previews.json.')
    }
    expected.add(art.file)
  }
  if (!building) for (const name of generated) expected.add(name)

  // tools/photos/check.mjs verifies each pocket in both sizes, including metadata.
  // We also check their parent folders so a link cannot silently replace the tree.
  const site = join(root, 'site')
  if (!existsSync(site) || !lstatSync(site).isDirectory()) throw Error('Use a real site/ folder.')
  function visit(prefix) {
    for (const item of readdirSync(join(site, prefix), {withFileTypes: true})) {
      const path = prefix + item.name
      if (item.isDirectory() && ['art','art/puzzles','css','fonts','photos','photos/t'].includes(path)) {
        visit(path + '/')
      } else if (item.isFile() && (expected.delete(path) || (building && generated.includes(path)) ||
                 /^photos\/(?:t\/)?\d+-[1-9]\.webp$/.test(path))) {
        continue
      } else {
        throw Error('Unexpected file or link in site/' + prefix + '. Check hidden files such as .DS_Store and Thumbs.db. Move private work out of site/.')
      }
    }
  }
  visit('')
  if (expected.size) throw Error('Missing site files: ' + [...expected].join(', '))
  for (const {file} of Object.values(source.previews)) {
    if (!lstatSync(join(site, file)).size) throw Error('A full puzzle picture is empty.')
  }
}
