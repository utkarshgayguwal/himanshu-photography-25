// Turns a media reference from the data into URLs the browser can load.
//
// A reference is either
//   - a key such as "bridal/bridal-08" (local file processed by `npm run media`), or
//   - an object from the backend: { url, width, height, blur?, srcSet? }.
//
// VITE_MEDIA_BASE_URL lets the files move to a CDN later without touching any component.

import manifest from '../data/generated/media-manifest.json'

const BASE = (import.meta.env.VITE_MEDIA_BASE_URL || '/media').replace(/\/$/, '')

export function getImage(ref) {
  if (!ref) return null
  if (typeof ref === 'object') {
    return {
      src: ref.url,
      srcSet: ref.srcSet,
      width: ref.width ?? 1200,
      height: ref.height ?? 1600,
      blur: ref.blur,
    }
  }
  const entry = manifest.images[ref]
  if (!entry) {
    if (import.meta.env.DEV) console.warn(`[media] Unknown image "${ref}". Run npm run media.`)
    return null
  }
  const url = (w) => `${BASE}/images/${ref}-${w}.webp`
  const largest = entry.widths.at(-1)
  return {
    src: url(entry.widths.find((w) => w >= 960) ?? largest),
    srcSet: entry.widths.map((w) => `${url(w)} ${w}w`).join(', '),
    width: entry.width,
    height: entry.height,
    blur: entry.blur,
  }
}

export function getReel(ref) {
  if (!ref) return null
  if (typeof ref === 'object') {
    return {
      src: ref.url,
      preview: ref.previewUrl ?? ref.url,
      poster: ref.posterUrl,
      width: ref.width ?? 720,
      height: ref.height ?? 1280,
      duration: ref.duration,
      landscape: (ref.width ?? 720) > (ref.height ?? 1280),
    }
  }
  const entry = manifest.reels[ref]
  if (!entry) return null
  return {
    src: `${BASE}/reels/${ref}.mp4`,
    preview: `${BASE}/reels/${ref}-preview.mp4`,
    poster: `${BASE}/reels/${ref}-poster.webp`,
    width: entry.width,
    height: entry.height,
    duration: entry.duration,
    blur: entry.blur,
    landscape: entry.width > entry.height,
  }
}

export const formatDuration = (s) => (s ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : '')
