// Keep public reference information. Never copy the previous owner's identity or pockets.
import { randomUUID } from 'node:crypto'

function designID(card) {
  const name = card.name.normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  if (!name) throw Error('Assign an explicit design ID to ' + card.name)
  return card.series + '-' + name
}

export function blankCollection(source, owner) {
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
    } else if (base.id === 'wacky-packs' && photographed && !card.id) {
      const quote = prices.stickers[key]
      if (!quote) continue
      market.stickers[id] = quote.usd == null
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
    series, wants, stickers: {}, puzzles, previews: source.previews, unplaced: {}, market
  }
}
