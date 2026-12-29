import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateCorners } from './geometry.mjs'

export const root = fileURLToPath(new URL('../../', import.meta.url))
export const output = join(root, 'site', 'photos')
export const previewWidth = 900
export const sizes = [
  { path: '', width: 750, height: 1050, quality: 86 },
  { path: 't', width: 250, height: 350, quality: 77 }
]

export async function readFrames(selected = [], allowEmpty = false) {
  const config = JSON.parse(await readFile(join(root, 'collection', 'frames.json'), 'utf8'))
  if (config.version !== 1 || config.previewWidth !== previewWidth) {
    throw new Error('Expected frames version 1 and a 900-pixel preview width')
  }
  const ids = selected.length ? selected : Object.keys(config.pages)
  if (!ids.length && !allowEmpty) throw new Error('There are no photos to import.')
  return ids.map(id => {
    const page = config.pages[id]
    if (!/^\d+$/.test(id) || !page || !Array.isArray(page.slots) ||
        !page.slots.length || page.slots.length > 9 ||
        typeof page.file !== 'string' || !/^[^/\\]+\.(?:jpe?g|webp|png)$/i.test(page.file)) {
      throw new Error('Check the photo name and slot list for ' + id)
    }
    const slots = []
    for (const [index, corners] of page.slots.entries()) {
      if (corners === null) continue
      const key = id + '-' + (index + 1)
      // The renderer also checks the upper Y bound against the private photo.
      validateCorners(key, corners, previewWidth, Infinity)
      slots.push({ key, index, corners })
    }
    if (!slots.length) throw new Error(id + ' has no marked cards.')
    return { id, file: page.file, slots }
  })
}
