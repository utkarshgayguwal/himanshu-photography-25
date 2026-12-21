import { readFileSync } from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { business } from './src/data/business.js'
import { HERO_SIZES } from './src/lib/heroSizes.js'

/** Tells the browser about the hero photo in the HTML itself, so it loads alongside the code instead of after it. */
function preloadHero(mediaBase) {
  return {
    name: 'preload-hero',
    transformIndexHtml() {
      const manifest = JSON.parse(readFileSync(new URL('./src/data/generated/media-manifest.json', import.meta.url), 'utf8'))
      const photo = manifest.images[business.heroImage]
      if (!photo) return []
      const url = (w) => `${mediaBase}/images/${business.heroImage}-${w}.webp`
      return [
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

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  return {
    plugins: [react(), tailwindcss(), preloadHero((env.VITE_MEDIA_BASE_URL || '/media').replace(/\/$/, ''))],
    server: { host: true },
  }
})
