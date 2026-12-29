// Check reviewed evidence offline. Only --recalculate writes back to the source file.
import assert from 'node:assert/strict'
import {readFileSync, writeFileSync} from 'node:fs'

const args = process.argv.slice(2)
const recalculate = args.includes('--recalculate')
const paths = args.filter(arg => arg !== '--recalculate')
assert(paths.length <= 1 && !paths[0]?.startsWith('-'), 'Use node tools/market/check.mjs [--recalculate] [file.json]')
const file = paths[0] || new URL('../../collection/market.json', import.meta.url)
const market = JSON.parse(readFileSync(file, 'utf8'))
const sales = new Set()
let checked = 0
let unpriced = 0

function date(day, latest, key) {
  const time = Date.parse(day)
  assert(Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === day && day <= latest,
    key + ' needs a valid date on or before ' + latest)
}

function cents(value, key) {
  const amount = Math.round(value * 100)
  assert(Number.isSafeInteger(amount) && amount > 0 && amount / 100 === value,
    key + ' needs a positive price in dollars and cents. Use null for unknown prices.')
  return amount
}

function url(value, key) {
  assert(URL.canParse(value) && new URL(value).protocol === 'https:', key + ' needs an HTTPS source link')
}

function checkQuote(key, quote) {
  assert(Object.hasOwn(market.sources, quote.source), key + ' needs a source')
  if (quote.usd === null) {
    assert(quote.note?.trim() && !quote.comparables?.length, key + ' needs a reason for leaving the price out')
    if (quote.url) url(quote.url, key)
    unpriced++
    return
  }
  assert(['sold', 'guide', 'asking'].includes(quote.kind), key + ' needs a price type')
  if (quote.proxy) assert(quote.kind === 'guide' && quote.note?.trim(), key + ' needs an explanation of the estimate')
  const rows = quote.comparables
  if (!rows?.length) {
    assert(!quote.proxy && quote.kind !== 'sold', key + ' needs evidence of individual sales')
    cents(quote.usd, key)
    date(quote.date, market.asOf, key)
    url(quote.url, key)
    return
  }
  assert(Array.isArray(rows) && (quote.kind === 'sold' || quote.proxy), key + ' mixes sales and other prices')
  const seen = new Set()
  for (const row of rows) {
    url(row.url, key)
    date(row.date, market.asOf, key)
    assert(row.condition?.trim(), key + ' needs a condition for each sale')
    const sale = row.url + ' ' + row.date
    assert(!seen.has(sale), key + ' repeats a sale at ' + row.url)
    seen.add(sale)
    sales.add(sale)
  }
  if (recalculate) rows.sort((a, b) => b.date.localeCompare(a.date))
  assert(rows.every((row, i) => !i || row.date <= rows[i - 1].date), key + ' needs newest sales first')
  const values = rows.map(row => cents(row.usd, key)).sort((a, b) => a - b)
  // Add the two middle prices in cents. An odd sample uses the middle price twice.
  const n = values.length
  const middle = values[Math.floor((n - 1) / 2)] + values[Math.floor(n / 2)]
  const expected = {
    usd: Math.round(middle / 2) / 100, samples: n, date: rows[0].date, url: rows[0].url,
    condition: rows.every(row => row.condition === rows[0].condition) ? rows[0].condition : 'Mixed condition',
    low: n > 1 ? values[0] / 100 : undefined, high: n > 1 ? values[n - 1] / 100 : undefined
  }
  if (recalculate) Object.assign(quote, expected)
  for (const [field, value] of Object.entries(expected)) {
    assert.equal(quote[field], value, key + ' has an incorrect ' + field + '. Expected ' + value)
  }
}

assert.equal(market.currency, 'USD')
date(market.asOf, new Date().toISOString().slice(0, 10), 'Snapshot')
for (const [key, source] of Object.entries(market.sources)) {
  assert(source.title?.trim(), key + ' needs a source name')
  url(source.url, key)
}
for (const section of ['stickers', 'pieces', 'puzzles']) {
  for (const [id, quote] of Object.entries(market[section])) {
    checkQuote(section + '/' + id, quote)
    checked++
  }
}
if (recalculate) writeFileSync(file, JSON.stringify(market, null, 2) + '\n')
console.log('Checked ' + checked + ' entries. ' + sales.size + ' distinct sale links and dates. ' + unpriced + ' entries left unpriced.')
