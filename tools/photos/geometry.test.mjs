import test from 'node:test'
import assert from 'node:assert/strict'
import { extractCard, projection, validateCorners } from './geometry.mjs'

test('a photographed card maps its corners and the crossing of its two diagonals', () => {
  const corners = [2, 0, 4, 0, 5, 2, 1, 2]
  validateCorners('1-1', corners, 6, 2)
  const [a, b, c, d, e, f, g, h] = projection(corners)
  function expectPoint(u, v, x, y) {
    const denominator = g * u + h * v + 1
    assert.ok(Math.abs((a * u + b * v + c) / denominator - x) < 1e-8)
    assert.ok(Math.abs((d * u + e * v + f) / denominator - y) < 1e-8)
  }
  expectPoint(0, 0, 2, 0)
  expectPoint(1, 0, 4, 0)
  expectPoint(1, 1, 5, 2)
  expectPoint(0, 1, 1, 2)
  expectPoint(.5, .5, 3, 2 / 3)
})

test('the crop uses pixel centers, preserving orientation and full edges', () => {
  const photo = {
    info: { width: 2, height: 2 },
    data: Buffer.from([255, 0, 0, 0, 255, 0, 0, 0, 255, 255, 255, 255])
  }
  const square = [0, 0, 2, 0, 2, 2, 0, 2]
  assert.deepEqual(extractCard(photo, square, 2, 2), photo.data)
  assert.deepEqual([...extractCard(photo, square, 1, 1)], [128, 128, 128])
})

test('out-of-frame, crossed, reversed and collapsed corners identify the bad slot', () => {
  for (const corners of [
    [0, 0, 11, 0, 10, 10, 0, 10],
    [0, 0, 10, 10, 10, 0, 0, 10],
    [0, 0, 0, 10, 10, 10, 10, 0],
    [0, 0, 10, 0, 10, 0, 0, 10],
    [0, 0, 10, 0, 10, 10, 0, NaN]
  ]) {
    assert.throws(() => validateCorners('42-5', corners, 10, 10), /42-5/)
  }
})
