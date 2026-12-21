import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { business } from './src/data/business.js'
import { HERO_SIZES } from './src/lib/heroSizes.js'

/** Tells the browser about the hero photo and the name's font in the HTML itself, so they load alongside the code instead of after it. */
function preloadHero(mediaBase) {
  return {
    name: 'preload-hero',
    transformIndexHtml(_html, { bundle }) {
      const fonts = Object.keys(bundle ?? {})
        .filter((file) => file.endsWith('.woff2'))
        .map((file) => ({
          tag: 'link',
          injectTo: 'head-prepend',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${file}`, crossorigin: true },
        }))
      const manifest = JSON.parse(readFileSync(new URL('./src/data/generated/media-manifest.json', import.meta.url), 'utf8'))
      const photo = manifest.images[business.heroImage]
      if (!photo) return fonts
      const url = (w) => `${mediaBase}/images/${business.heroImage}-${w}.webp`
      return [
        ...fonts,
        {
          tag: 'link',
          injectTo: 'head-prepend',
          attrs: {
            rel: 'preload',
            as: 'image',
            type: 'image/webp',
            imagesrcset: photo.widths.map((w) => `${url(w)} ${w}w`).join(', '),
            imagesizes: HERO_SIZES,
            fetchpriority: 'high',
          },
        },
      ]
    },
  }
}

/** Writes down the size of every reel for worker/index.js, which needs it to serve videos in pieces. */
function reelSizes() {
  return {
    name: 'reel-sizes',
    apply: 'build',
    closeBundle() {
      const dir = new URL('./public/media/reels/', import.meta.url)
      const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.mp4')) : []
      const sizes = Object.fromEntries(files.map((f) => [`/media/reels/${f}`, statSync(new URL(f, dir)).size]))
      writeFileSync(new URL('./worker/reel-sizes.json', import.meta.url), JSON.stringify(sizes, null, 2) + '\n')
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  return {
    plugins: [react(), tailwindcss(), preloadHero((env.VITE_MEDIA_BASE_URL || '/media').replace(/\/$/, '')), reelSizes()],
    server: { host: true },
  }
})
