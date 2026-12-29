// Check the reference data before importing photos or looking up prices.
// With --complete, also check the known title counts against the collector lists.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const load = name => JSON.parse(readFileSync(new URL('../../collection/' + name + '.json', import.meta.url), 'utf8'))
const series = load('series')
const stickers = load('stickers')
const wants = load('wants')
const complete = process.argv.includes('--complete')
const counts = {os1:30, os2:33, os3:30, os4:32, os5:32, os6:33, os7:33, os8:30, os9:29, os10:30, wb1:24, ans2:60}
const keys = new Set()
const titles = new Map()
const numbers = new Map()
const urls = new Set()

function checkSources(id, row) {
  assert(row.name?.trim(), 'Missing name for ' + id)
  if (complete) assert(row.sources?.length, 'Missing source for ' + id)
  for (const href of row.sources ?? []) {
    const url = new URL(href)
    assert(['https:', 'http:'].includes(url.protocol) && !url.username && !url.password, 'Invalid reference for ' + id)
    urls.add(href)
  }
}

for (const [id, group] of Object.entries(series)) {
  checkSources(id, group)
  assert(group.year == null || Number.isInteger(group.year), 'Invalid year for ' + id)
  titles.set(id, new Set())
  numbers.set(id, new Set())
}

for (const table of [stickers, wants]) {
  for (const [id, row] of Object.entries(table)) {
    const group = titles.get(row.series)
    const label = row.name?.trim().toLowerCase()
    checkSources(id, row)
    assert(group, 'Unknown series for ' + id)
    assert(!keys.has(id), 'Repeated ID ' + id)
    keys.add(id)
    if (table === wants) {
      assert(!group.has(label), 'Already in the catalogue for this series: ' + id)
    } else {
      assert([0, 90, 180, 270].includes(row.rotate ?? 0), 'Invalid rotation for ' + id)
      if (row.confidence != null) assert(['confirmed', 'likely', 'uncertain'].includes(row.confidence), 'Invalid confidence for ' + id)
      if (complete) assert(row.product && row.note && row.confidence, 'Incomplete sticker ' + id)
    }
    group.add(label)
    if (row.number != null) {
      assert(typeof row.number === 'string' && row.number.trim(), 'Invalid number for ' + id)
      numbers.get(row.series).add(row.number)
    }
    if (/^(os([1-9]|1[0-6])|wb1)$/.test(row.series)) assert(row.number == null, 'Unnumbered issue ' + id)
    if (row.series === 'ans2') assert(/^(?:[1-9]|[1-4][0-9]|5[0-5]|B[3-7])$/.test(row.number), 'Unexpected ANS2 number for ' + id)
  }
}

for (const [id, group] of titles) {
  if (complete && counts[id]) assert.equal(group.size, counts[id], 'Wrong title count for ' + id)
  if (id === 'ans2') assert.equal(numbers.get(id).size, group.size, 'Check ANS2 numbers against titles')
}
console.log(Object.keys(stickers).length, 'photographed titles,', Object.keys(wants).length, 'other titles,', titles.size, 'series,', urls.size, 'distinct source links')
