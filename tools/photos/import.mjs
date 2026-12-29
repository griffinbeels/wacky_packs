import { mkdir } from 'node:fs/promises'
import { resolve, join, basename } from 'node:path'
import sharp from 'sharp'
import { extractCard, validateCorners } from './geometry.mjs'
import { output, previewWidth, readFrames, root, sizes } from './frames.mjs'

const [command, ...args] = process.argv.slice(2)

async function preview(files) {
  const previews = join(root, 'private', 'previews')
  await mkdir(previews, { recursive: true })
  for (const file of files) {
    const name = basename(file) + '.jpg'
    await sharp(resolve(file)).autoOrient().resize(previewWidth)
      .jpeg({ quality: 94 }).toFile(join(previews, name))
    console.log('Preview saved to private/previews/' + name)
  }
}

async function render([source, ...selected]) {
  // Check all selected photos and their coordinates before writing any crops.
  const pages = await readFrames(selected)
  for (const page of pages) {
    page.file = join(resolve(source), page.file)
    const { autoOrient: { width, height } } = await sharp(page.file).metadata()
    if (Math.min(width, height) < 2) throw new Error(page.id + ' is too small to crop.')
    const scale = width / previewWidth
    for (const slot of page.slots) {
      validateCorners(slot.key, slot.corners, previewWidth, Math.round(height / scale))
      slot.corners = slot.corners.map(n => n * scale)
    }
  }
  await mkdir(join(output, 't'), { recursive: true })
  for (const { id, file, slots } of pages) {
    // Decode one page at a time so that an entire binder fits on a laptop.
    const photo = await sharp(file).autoOrient().removeAlpha().toColourspace('srgb')
      .raw().toBuffer({ resolveWithObject: true })
    for (const { key, corners } of slots) {
      const raw = { width: sizes[0].width, height: sizes[0].height, channels: 3 }
      const pixels = extractCard(photo, corners, raw.width, raw.height)
      for (const size of sizes) {
        await sharp(pixels, { raw }).resize(size.width, size.height)
          .webp({ quality: size.quality, effort: 4 })
          .toFile(join(output, size.path, key + '.webp'))
      }
    }
    console.log(id + ' • ' + slots.length + ' pockets in two sizes')
  }
}

async function review(selected) {
  const proofs = join(root, 'private', 'proofs')
  await mkdir(proofs, { recursive: true })
  const { width, height, path } = sizes[1]
  for (const { id, slots } of await readFrames(selected)) {
    const tiles = slots.map(({ key, index }) => ({
      input: join(output, path, key + '.webp'),
      left: 6 + (index % 3) * (width + 6),
      top: 6 + Math.floor(index / 3) * (height + 6)
    }))
    await sharp({ create: {
      width: 3 * width + 24, height: 3 * height + 24, channels: 3, background: '#35453b'
    } }).composite(tiles).jpeg({ quality: 92 }).toFile(join(proofs, id + '.jpg'))
    console.log('Check private/proofs/' + id + '.jpg against the original.')
  }
}

if (command === 'preview' && args.length) await preview(args)
else if (command === 'render' && args.length) await render(args)
else if (command === 'review') await review(args)
else {
  console.error('Run node tools/photos/import.mjs preview PHOTO..., render FOLDER [PAGE...], or review [PAGE...]')
  process.exitCode = 1
}
