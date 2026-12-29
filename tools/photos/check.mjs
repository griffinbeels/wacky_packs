// The site can run this release check with Node alone, without private photos.
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { output, readFrames, sizes } from './frames.mjs'

const pages = await readFrames([], true)
const keys = new Set(pages.flatMap(page => page.slots.map(slot => slot.key + '.webp')))

for (const { path, width, height } of sizes) {
  const folder = join(output, path)
  const missing = new Set(keys)
  let total = 0
  let entries
  try { entries = await readdir(folder, { withFileTypes: true }) }
  catch (error) {
    if (!keys.size && error.code === 'ENOENT') continue
    throw error
  }
  for (const entry of entries) {
    if (entry.isDirectory() && !path && entry.name === 't') continue
    if (!entry.isFile() || !missing.delete(entry.name)) {
      throw new Error('Unexpected file in site/photos: ' + join(path, entry.name))
    }
    const bytes = await readFile(join(folder, entry.name))
    // The encoder writes a simple WebP containing one VP8 image. Enforce
    // exactly that format so extra EXIF, XMP and ICC chunks cannot slip in.
    const chunk = bytes.readUInt32LE(16)
    if (bytes.toString('latin1', 0, 4) !== 'RIFF' ||
        bytes.readUInt32LE(4) + 8 !== bytes.length ||
        bytes.toString('latin1', 8, 16) !== 'WEBPVP8 ' ||
        chunk + (chunk % 2) + 20 !== bytes.length ||
        bytes.readUIntBE(23, 3) !== 0x9d012a ||
        (bytes.readUInt16LE(26) & 0x3fff) !== width ||
        (bytes.readUInt16LE(28) & 0x3fff) !== height) {
      throw new Error(entry.name + ': check dimensions, file format or embedded metadata')
    }
    total += bytes.length
  }
  if (missing.size) throw new Error('Missing photos: ' + [...missing].join(', '))
  console.log(keys.size + ' images at ' + width + '×' + height + ', ' + total + ' bytes.')
}
