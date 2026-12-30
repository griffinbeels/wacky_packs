import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { assemble, catalogueScripts, readCollection } from './catalogue.mjs'
import { reviewPublicFiles } from './public-files.mjs'
import { root } from './photos/frames.mjs'

// Works before npm ci. Check the site on disk as well as Git's file list.
try {
  const source = readCollection(root)
  reviewPublicFiles(root, source)
  let expected
  try { expected = catalogueScripts(assemble(source)) }
  catch { throw Error('Check the collection records against docs/data.md.') }
  for (const [file, data] of Object.entries(expected)) {
    const current = readFileSync(join(root, 'site', file), 'utf8')
    if (current.replaceAll('\r\n', '\n') !== data) {
      throw Error('Outdated site/' + file + '. Review the source and run npm run build before sharing.')
    }
  }
  await import('./photos/check.mjs')
  console.log('Public file list, collection links, generated data and card images passed.')
} catch (error) {
  console.error(error instanceof SyntaxError ? 'Check the JSON in collection/.' : error.message)
  process.exitCode = 1
}
