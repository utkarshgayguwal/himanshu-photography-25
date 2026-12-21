// Turns the raw photos in /images and videos in /reels into web-ready files.
// Nothing here is specific to one file: add, remove or rename media and run it again.
//
//   npm run media            -> process only files that are new or changed
//   npm run media -- --force -> rebuild everything
//
// Input:
//   images/<category>/<any name>.jpg|jpeg|png|webp   each folder is a portfolio category
//   reels/<any name>.mp4|mov|webm|m4v                vertical or landscape, detected automatically
//
// Output:
//   public/media/images/<category>/<name>-<width>.webp   responsive sizes
//   public/media/reels/<name>.mp4                        full video, compressed, with sound
//   public/media/reels/<name>-preview.mp4                8-second muted loop for autoplay
//   public/media/reels/<name>-poster.webp                still frame shown before playback
//   public/og-image.jpg                                  link preview, cropped from business.shareImage
//   src/data/generated/media-manifest.json               what exists, sizes, shapes, blur placeholders
//
// Photos are turned upright from their camera (EXIF) orientation. A photo that is stored sideways
// without EXIF data should be rotated once in any photo editor before adding it.
// The raw folders are never modified.

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, join, relative } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const RAW_IMAGES = join(root, 'images')
const RAW_REELS = join(root, 'reels')
const OUT = join(root, 'public', 'media')
const MANIFEST = join(root, 'src', 'data', 'generated', 'media-manifest.json')
const force = process.argv.includes('--force')

const WIDTHS = [480, 960, 1600]
const MAX_WIDTH = 2000
const QUALITY = 74
const IMAGE_EXT = /\.(jpe?g|png|webp|avif|tiff?)$/i
const VIDEO_EXT = /\.(mp4|mov|webm|m4v)$/i

// "My Photo 01.JPG" -> "my-photo-01": safe for URLs.
const slug = (s) =>
  s
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
const naturalSort = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })

const previous = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : { images: {}, reels: {} }
const manifest = { images: {}, reels: {} }
const keep = new Set() // every output file that should exist after this run

const isStale = (src, out) => force || !existsSync(out) || statSync(out).mtimeMs < statSync(src).mtimeMs
const listDir = (dir) => (existsSync(dir) ? readdirSync(dir).sort(naturalSort) : [])

async function processImages() {
  for (const folder of listDir(RAW_IMAGES)) {
    const dir = join(RAW_IMAGES, folder)
    if (!statSync(dir).isDirectory() || folder.startsWith('.')) continue
    const category = slug(folder)
    const outDir = join(OUT, 'images', category)
    mkdirSync(outDir, { recursive: true })

    for (const file of listDir(dir)) {
      if (!IMAGE_EXT.test(file) || file.startsWith('.')) continue
      const src = join(dir, file)
      const name = slug(basename(file, extname(file)))
      const key = `${category}/${name}`

      // .rotate() with no angle applies the camera's EXIF orientation.
      const base = () => sharp(src).rotate()
      const old = previous.images?.[key]
      const oldOutputs = old?.widths?.map((w) => join(outDir, `${name}-${w}.webp`)) ?? []
      const upToDate = old && oldOutputs.length && oldOutputs.every((f) => !isStale(src, f))

      if (upToDate) {
        manifest.images[key] = { ...old, category, name }
        oldOutputs.forEach((f) => keep.add(f))
        continue
      }

      const { info } = await base().toBuffer({ resolveWithObject: true })
      const widths = [...new Set([...WIDTHS.filter((w) => w < info.width), Math.min(info.width, MAX_WIDTH)])].sort((a, b) => a - b)
      for (const w of widths) {
        const out = join(outDir, `${name}-${w}.webp`)
        await base().resize({ width: w }).webp({ quality: QUALITY, effort: 5 }).toFile(out)
        keep.add(out)
      }
      const blur = await base().resize({ width: 16 }).webp({ quality: 40 }).toBuffer()
      manifest.images[key] = {
        category,
        name,
        width: info.width,
        height: info.height,
        widths,
        blur: `data:image/webp;base64,${blur.toString('base64')}`,
      }
      console.log(`image  ${key}  ${info.width}x${info.height}`)
    }
  }
}

const ffmpeg = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' })
const probe = (file) => {
  const json = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file]).toString(),
  )
  return { width: json.streams[0].width, height: json.streams[0].height, duration: Number(json.format.duration) }
}
const orientationOf = (w, h) => (w > h ? 'landscape' : w === h ? 'square' : 'portrait')

// Poster: grab a few frames and keep the most detailed one, so title cards and black fades are skipped.
// PNG size is a simple stand-in for "how much is in the picture".
// The preview loop starts at the same moment.
function pickPosterFrame(file, duration) {
  const candidates = [0.12, 0.3, 0.48, 0.66].map((p) => {
    const time = Number((duration * p).toFixed(2))
    const frame = execFileSync('ffmpeg', ['-v', 'error', '-ss', String(time), '-i', file, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], {
      maxBuffer: 64 * 1024 * 1024,
    })
    return { time, frame }
  })
  return candidates.reduce((best, c) => (c.frame.length > best.frame.length ? c : best))
}

// Short side becomes `size` px, whatever the orientation.
const fit = (size) => `scale='if(gt(iw,ih),-2,${size})':'if(gt(iw,ih),${size},-2)'`

async function processReels() {
  const outDir = join(OUT, 'reels')
  mkdirSync(outDir, { recursive: true })
  for (const file of listDir(RAW_REELS)) {
    if (!VIDEO_EXT.test(file) || file.startsWith('.')) continue
    const src = join(RAW_REELS, file)
    const name = slug(basename(file, extname(file)))
    const full = join(outDir, `${name}.mp4`)
    const preview = join(outDir, `${name}-preview.mp4`)
    const poster = join(outDir, `${name}-poster.webp`)
    ;[full, preview, poster].forEach((f) => keep.add(f))

    const old = previous.reels?.[name]
    const needFull = isStale(src, full)
    const needPreview = isStale(src, preview)
    const needPoster = isStale(src, poster) || !old?.blur
    if (!needFull && !needPreview && !needPoster && old) {
      const { width, height } = probe(full)
      manifest.reels[name] = { ...old, name, width, height, orientation: orientationOf(width, height) }
      continue
    }

    const { duration } = probe(src)
    const pick = needPreview || needPoster ? pickPosterFrame(src, duration) : null
    // ffmpeg applies any rotation metadata itself, so the output is the right way up.
    if (needFull)
      ffmpeg(['-i', src, '-vf', fit(720), '-c:v', 'libx264', '-preset', 'slow', '-crf', '29', '-profile:v', 'high',
        '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', full])
    if (needPreview)
      ffmpeg(['-ss', String(Math.max(0, Math.min(pick.time, duration - 8))), '-t', '8', '-i', src, '-vf', fit(480), '-c:v', 'libx264', '-preset', 'slow',
        '-crf', '31', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', preview])
    const { width, height } = probe(full)

    let blur = old?.blur
    if (needPoster) {
      const frame = await sharp(pick.frame).resize({ width, height, fit: 'cover' }).png().toBuffer()
      await sharp(frame).webp({ quality: 72 }).toFile(poster)
      blur = `data:image/webp;base64,${(await sharp(frame).resize({ width: 16 }).webp({ quality: 40 }).toBuffer()).toString('base64')}`
    }

    manifest.reels[name] = {
      name,
      width,
      height,
      orientation: orientationOf(width, height),
      duration: Math.round(duration),
      blur,
    }
    const mb = (f) => (statSync(f).size / 1048576).toFixed(1)
    console.log(`reel   ${name}  ${width}x${height}  ${Math.round(duration)}s  full ${mb(full)} MB, preview ${mb(preview)} MB`)
  }
}

async function processShareImage() {
  // Link preview for WhatsApp/Facebook, from the photo chosen in the data (the hero photo if none is).
  const dataFile = join(root, 'src', 'data', 'business.js')
  const { business } = await import(pathToFileURL(dataFile).href)
  const key = business.shareImage ?? business.heroImage
  const entry = manifest.images[key]
  if (!entry) return console.warn(`! share image "${key}" not found, og-image.jpg not updated`)
  const src = join(OUT, 'images', `${key}-${entry.widths.at(-1)}.webp`)
  const og = join(root, 'public', 'og-image.jpg')
  if (!isStale(src, og) && !isStale(dataFile, og)) return

  const [W, H] = [1200, 630]
  let image = sharp(src)
  if (typeof business.shareFocus === 'number') {
    const { data, info } = await image.resize(W, H, { fit: 'outside' }).toBuffer({ resolveWithObject: true })
    const focus = Math.min(1, Math.max(0, business.shareFocus))
    image = sharp(data).extract({
      left: Math.round((info.width - W) / 2),
      top: Math.round((info.height - H) * focus),
      width: W,
      height: H,
    })
  } else image = image.resize(W, H, { fit: 'cover', position: 'attention' })
  await image.jpeg({ quality: 82 }).toFile(og)
  console.log(`extra  og-image.jpg  from ${key}`)
}

// Delete outputs whose source photo or video was removed or renamed.
function prune(dir) {
  if (!existsSync(dir)) return
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) {
      prune(path)
      if (!readdirSync(path).length) rmSync(path, { recursive: true })
    } else if (!keep.has(path)) {
      rmSync(path)
      console.log(`removed ${relative(root, path)}`)
    }
  }
}

await processImages()
await processReels()
prune(OUT)
mkdirSync(dirname(MANIFEST), { recursive: true })
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n')
await processShareImage()
console.log(`\nmanifest -> ${relative(root, MANIFEST)}  (${Object.keys(manifest.images).length} images, ${Object.keys(manifest.reels).length} reels)`)
