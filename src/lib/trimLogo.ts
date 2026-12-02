import { useEffect, useState } from 'react'

// Many logo files have empty space around the actual logo (transparent or a
// plain background), which makes the logo look tiny once it's scaled to fit.
// trimLogo() draws the image on a canvas, finds where the logo really is, and
// returns a cropped copy (as a data URL). Results are cached per image URL.

const cache = new Map<string, Promise<string>>()

/** Longest side, in pixels, used to measure and crop (enough for crisp display). */
const SIZE = 800
/** Don't bother cropping off less than this share of the width or height. */
const MIN_CROP = 0.03

function load(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

async function trim(src: string): Promise<string> {
  const img = await load(src)
  // SVGs without a size report 0; draw them at a sensible size anyway
  const w0 = img.naturalWidth || SIZE
  const h0 = img.naturalHeight || SIZE / 2
  const scale = Math.min(SIZE / w0, SIZE / h0, 4)
  const w = Math.max(1, Math.round(w0 * scale))
  const h = Math.max(1, Math.round(h0 * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return src
  ctx.drawImage(img, 0, 0, w, h)
  const { data } = ctx.getImageData(0, 0, w, h)

  // The background is whatever the top-left corner is: transparent, or a plain colour (e.g. white JPGs).
  const [br, bg, bb, ba] = [data[0], data[1], data[2], data[3]]
  const transparentBg = ba < 40
  const isBackground = (i: number) =>
    transparentBg
      ? data[i + 3] < 40 // faint shadows / glows count as empty space
      : Math.abs(data[i] - br) + Math.abs(data[i + 1] - bg) + Math.abs(data[i + 2] - bb) < 48 && data[i + 3] > 200

  let top = h
  let left = w
  let right = -1
  let bottom = -1
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (isBackground((y * w + x) * 4)) continue
      if (y < top) top = y
      if (y > bottom) bottom = y
      if (x < left) left = x
      if (x > right) right = x
    }
  }
  if (right < 0) return src // nothing but background
  const cw = right - left + 1
  const ch = bottom - top + 1

  // A plain white background (common in JPG logos) shows as a white box on the
  // site's sand background, so make it transparent, softening the edges.
  const whiteBg = !transparentBg && br > 235 && bg > 235 && bb > 235
  if (whiteBg) {
    for (let i = 0; i < data.length; i += 4) {
      const lightest = Math.min(data[i], data[i + 1], data[i + 2])
      if (lightest > 235) data[i + 3] = 0
      else if (lightest > 200) data[i + 3] = Math.round(data[i + 3] * ((235 - lightest) / 35))
    }
    ctx.putImageData(new ImageData(data, w, h), 0, 0)
  } else if (transparentBg) {
    // faint shadows / glows around the logo: make them fully transparent
    let faint = false
    for (let i = 3; i < data.length; i += 4) if (data[i] > 0 && data[i] < 40) { data[i] = 0; faint = true }
    if (faint) ctx.putImageData(new ImageData(data, w, h), 0, 0)
    else if (cw > w * (1 - MIN_CROP) && ch > h * (1 - MIN_CROP)) return src // already tight
  } else if (cw > w * (1 - MIN_CROP) && ch > h * (1 - MIN_CROP)) return src // already tight

  const pad = Math.round(Math.max(cw, ch) * 0.02) // keep a hair of breathing room
  const x = Math.max(0, left - pad)
  const y = Math.max(0, top - pad)
  const out = document.createElement('canvas')
  out.width = Math.min(w, right + pad + 1) - x
  out.height = Math.min(h, bottom + pad + 1) - y
  out.getContext('2d')!.drawImage(canvas, x, y, out.width, out.height, 0, 0, out.width, out.height)
  return out.toDataURL('image/png')
}

/** The logo with its empty margins cropped off (or the original if that fails). */
export function trimLogo(src: string): Promise<string> {
  let p = cache.get(src)
  if (!p) {
    p = trim(src).catch(() => src)
    cache.set(src, p)
  }
  return p
}

/** The logo with its empty margins cropped off; null until that's ready. */
export function useTrimmed(src: string | undefined): string | null {
  const [out, setOut] = useState<{ src: string; trimmed: string } | null>(null)
  useEffect(() => {
    if (!src) return
    let live = true
    void trimLogo(src).then((trimmed) => live && setOut({ src, trimmed }))
    return () => {
      live = false
    }
  }, [src])
  return src && out?.src === src ? out.trimmed : null
}

