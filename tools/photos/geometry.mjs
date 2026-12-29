// Corners are measured in an upright preview. The order follows the paper's
// top left, top right, bottom right and bottom left, even on a tilted page.
export function validateCorners(id, points, width, height) {
  if (!Array.isArray(points) || points.length !== 8 ||
      points.some((n, i) => !Number.isFinite(n) || n < 0 || n > (i % 2 ? height : width))) {
    throw new Error(id + ': expected four corners inside the preview')
  }
  for (let i = 0; i < 8; i += 2) {
    const j = (i + 2) % 8, k = (i + 4) % 8
    const ax = points[j] - points[i], ay = points[j + 1] - points[i + 1]
    const bx = points[k] - points[j], by = points[k + 1] - points[j + 1]
    if (ax * by - ay * bx <= 1) {
      throw new Error(id + ': trace a convex card clockwise, starting at the top left')
    }
  }
}

// Project the unit square into the four measured corners. The two denominator
// coefficients account for foreshortening. A flat rectangle has g = h = 0.
export function projection([x0, y0, x1, y1, x2, y2, x3, y3]) {
  const dx = x0 - x1 + x2 - x3, dy = y0 - y1 + y2 - y3
  const ax = x1 - x2, ay = y1 - y2, bx = x3 - x2, by = y3 - y2
  const det = ax * by - ay * bx
  const g = (dx * by - dy * bx) / det
  const h = (ax * dy - ay * dx) / det
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0,
    y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h]
}

// Sample the photograph once, directly into a new RGB buffer. No original
// EXIF, thumbnail, filename or location data can travel through raw pixels.
export function extractCard({ data, info }, corners, width, height) {
  const [a, b, c, d, e, f, g, h] = projection(corners)
  const pixels = Buffer.alloc(width * height * 3)
  const stride = info.width * 3
  let offset = 0
  for (let y = 0; y < height; y++) {
    const v = (y + .5) / height
    for (let x = 0; x < width; x++) {
      const u = (x + .5) / width
      const factor = 1 / (1 + g * u + h * v)
      const sx = Math.max(0, Math.min(info.width - 1, (a * u + b * v + c) * factor - .5))
      const sy = Math.max(0, Math.min(info.height - 1, (d * u + e * v + f) * factor - .5))
      const ix = Math.min(info.width - 2, Math.floor(sx))
      const iy = Math.min(info.height - 2, Math.floor(sy))
      const dx = sx - ix, dy = sy - iy
      const start = iy * stride + ix * 3
      for (let i = start; i < start + 3; i++) {
        const top = data[i] + dx * (data[i + 3] - data[i])
        const bottom = data[i + stride] + dx * (data[i + stride + 3] - data[i + stride])
        pixels[offset++] = Math.round(top + dy * (bottom - top))
      }
    }
  }
  return pixels
}
