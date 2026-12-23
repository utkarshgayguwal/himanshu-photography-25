# CLAUDE.md

Portfolio site for Himanshu Photography 25 (wedding, pre-wedding and portrait photographer in Gadchandur, Chandrapur, Maharashtra).
It is a single-page static React site. Booking enquiries open WhatsApp with the message filled in. There is no backend yet.

- `frontend/`: the whole site. It has its own `package.json`, and all commands run from inside it.
- `backend/`: does not exist yet. It will sit beside `frontend/` with its own dependencies.
- `README.md`, `frontend/README.md`: user-facing docs (how to add media, edit content, deploy). Keep them in sync when behaviour changes.
- `TODO.md`: launch and content checklist. Tick items with `[x]` when done.

## Commands (run in `frontend/`)

```bash
npm run dev                 # Vite dev server on :5173 (host: true, so phones on the LAN can open it)
npm run build               # build to dist/; also writes worker/reel-sizes.json
npm run preview             # serve the build
npm run media               # optimise new or changed raw media (needs ffmpeg + ffprobe)
npm run media -- --force    # rebuild every media output
```

There are no tests, linter or formatter. To check a change, run `npm run build` and look at it in the browser at phone, tablet, laptop and desktop widths. The site must work on all of them, including Safari and iOS.

Stack: React 19, Vite 8, Tailwind CSS 4 (configured in CSS through `@theme` in `src/styles/index.css`; there is no tailwind config file), `motion/react`, Lenis, lucide-react, and `sharp` for the media script. Plain JavaScript and JSX, no TypeScript.

## Architecture

**Data flow.** All content lives in `frontend/src/data/*.js`. `src/data/index.js` gathers it into `staticContent`. `src/services/api.js` is the only place content is fetched from. With no `VITE_API_URL` it returns the static data. With one, it fetches `GET {API}/<resource>` for each key and falls back to the static data on an error or after the 8 s timeout. `src/context/ContentProvider.jsx` renders the static content at once and swaps in backend content when it arrives.
- Components never import from `src/data`. They call `useContent('services')` and similar.
- A new content resource is a new key in `staticContent`. Its key name is also its API path.
- The backend contract is listed at the top of `src/services/api.js` and in `frontend/README.md`, under "Adding a backend later".

**Enquiries.** `src/services/enquiry.js` validates the form and builds the WhatsApp message. It opens `wa.me` straight from the click so the browser does not block it as a pop-up. When there is a backend it also sends `POST /enquiries`.

**Page.** `src/App.jsx`: the `SECTIONS` array sets the section order. Sections are in `components/sections/`, the header, footer, smooth scroll and floating WhatsApp button are in `components/layout/`, and shared pieces (`Picture`, `Lightbox`, `Reveal`, `SplitWords`, `Counter`, icons) are in `components/ui/`. Section headings and intros come from `data/sections.js`.

**Media pipeline** (`scripts/optimize-media.mjs`):
- Input: raw photos in `frontend/images/<category>/` and raw videos in `frontend/reels/`. Both folders are gitignored and never deployed.
- Output: `public/media/images/<category>/<name>-<width>.webp` at widths 480, 960, 1600 and the original width up to 2000.
- Each reel gets `<name>.mp4` (720p with sound), `<name>-preview.mp4` (8 s muted loop) and `<name>-poster.webp`.
- Also writes `public/og-image.jpg`, cropped from `business.shareImage` and `business.shareFocus`.
- Records sizes, shapes, durations and 16 px blur placeholders in `src/data/generated/media-manifest.json`. Commit this file, but never edit it by hand.
- Only processes files that are new or changed. Deletes outputs whose source file is gone.
- File names are turned into slugs: `My Photo 01.JPG` becomes `my-photo-01`.

**Media references.** Data refers to media by key, such as `bridal/bridal-08` for a photo or `video-85386` for a reel. `src/lib/media.js` (`getImage`, `getReel`) looks the key up in the manifest and builds URLs under `VITE_MEDIA_BASE_URL`, or `/media` when that is not set. It also accepts backend objects (`{ url, width, height, blur }`) in place of keys.
- The portfolio is built from the manifest by `buildPortfolio()` in `data/portfolio.js`. Every folder becomes a filter tab, except the ones in `hiddenCategories` (such as `about` and `drone`, which are used elsewhere on the site).
- Reels are built from the manifest by `buildReels()` in `data/reels.js`.
- Optional per-file extras sit in data maps that skip files which no longer exist: `photoDetails` (alt text, `featured` true or a position number, `hidden`) and `reelDetails` (title, category, order, hidden).

**Loading performance**: test any change to these pieces on Safari as well.
- `vite.config.js` plugin `preloadHero` adds preload tags for the hero photo and the woff2 fonts to `index.html`. Its `imagesizes` comes from `src/lib/heroSizes.js`, which the Hero also uses. Keep the two in step, or the browser downloads the photo twice.
- `useNear` delays loading of photos and reels further down the page until the first screen has loaded and the element is within 1000 px of the screen.
- `Picture` draws the blur placeholder and the `srcset`.
- `Reveal` and `useReveal` handle scroll-in animation. `MotionConfig reducedMotion="user"` is set in `App.jsx`, and Lenis is turned off for users who prefer reduced motion.

## Hosting

The site is configured for two hosts:
- **Vercel** (the live site, `himanshu-photography-25.vercel.app`). Root Directory is `frontend`. `vercel.json` sets the cache headers and a rewrite that sends every route to the single page.
- **Cloudflare Workers.** `wrangler.jsonc` serves `dist/` as static files, with the 404 page from `public/404.html` and cache headers from `public/_headers`.
  - Only `/media/reels/*.mp4` runs through `worker/index.js`, which answers HTTP Range requests. Safari and iOS need these to play video, and Cloudflare's static file serving does not support them.
  - The worker reads file sizes from `worker/reel-sizes.json`. That file is gitignored and is written by the `reelSizes` plugin during `vite build`.
  - Wrangler is not a dependency of the project.

`public/404.html` is self-contained (inline CSS) because it is served without the build. SEO metadata and JSON-LD structured data are in `frontend/index.html`. Business facts such as email and rating are duplicated there and must be updated together with `data/business.js`.

## Rules for working here

- **Keep everything data-driven.** Never write code for one particular photo or reel, such as a rotation table or a hand-written file list. Lists come from the media folders and the manifest. Per-file extras go in the optional data maps. A broken source file is fixed on the file itself.
- **Content changes go in `src/data/`, not in components.** Use `visible: false` or `hidden: true` to hide something rather than deleting it.
- **No prices on the site.** Every shoot is quoted separately (`business.pricingNote`).
- **New media:** put photos in `images/<category>/` and videos in `reels/`, run `npm run media`, then commit `public/media/`, the manifest and `og-image.jpg` when it changed.
- **Code style:** small function components, 2-space indent, no semicolons, single quotes, Tailwind classes inline. Colour tokens: `ink`, `bone`, `paper`, `sindoor`, `zari`, `mute`, `umber`. Custom breakpoints: `xs` and `3xl`. The `--font-display` serif (Cormorant Garamond) is used only for the hero name. Everything else uses Familjen Grotesk, self-hosted through `src/styles/font.css`.
- **Comments** are short plain-English notes on why something is done, and do not restate the code.
- **Commits:** Conventional Commits with a scope (`fix(films): …`, `chore(services): …`, `docs: …`), one line, in lowercase.
- **Before committing, read the full staged diff.** The user commits in this repo too, so a hunk that is not part of your change means stop and check.
- **Never push.** Pushing redeploys the live site, and the user checks every change locally first.
