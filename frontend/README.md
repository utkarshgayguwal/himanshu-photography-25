# Himanshu Photography 25 — website

React + Vite + Tailwind CSS, with Motion (animations) and Lenis (smooth scrolling).
Runs as a static site on Vercel today. Ready to read from a backend later without changing any component.

## Run it

All commands run inside this `frontend/` folder. The backend will live separately in `../backend/`
with its own `package.json`, so their dependencies never mix.

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build locally
```

Media processing needs `ffmpeg` installed (`sudo apt install ffmpeg`).

## Adding photos and reels

1. Put photos in `frontend/images/<category>/` (any name, `.jpg`, `.png`, `.webp`).
   A new folder becomes a new filter tab on its own.
2. Put videos in `frontend/reels/` (vertical or landscape, `.mp4`, `.mov`, `.webm`).
3. Run:

   ```bash
   npm run media
   ```

   This makes small, fast versions in `public/media/`, picks poster frames, and updates
   `src/data/generated/media-manifest.json`. Only new or changed files are processed.
   Deleted files are removed from the site too. `npm run media -- --force` rebuilds everything.

That's all. They show up on the site automatically.

Optional polish (in `src/data`):

| What                                      | Where                                  |
| ----------------------------------------- | -------------------------------------- |
| Describe a photo (alt text), mark featured | `portfolio.js` → `photoDetails`        |
| Category name and order                   | `portfolio.js` → `categoryLabels`      |
| Hide a folder from the portfolio          | `portfolio.js` → `hiddenCategories`    |
| Reel title, label, order, hide            | `reels.js` → `reelDetails`             |

Photos are turned upright from their camera orientation (EXIF). A photo stored sideways
without that information should be rotated once in any photo editor before adding it.

The raw `images/` and `reels/` folders are not deployed (see `.gitignore`); only `public/media/` is.

## Editing content

Everything on the page comes from `src/data/`:

| File               | Contents                                                         |
| ------------------ | ---------------------------------------------------------------- |
| `business.js`      | Name, phone, WhatsApp, email, address, links, stats, about text, hero and founder photos |
| `services.js`      | Services (title, summary, what's included, icon, photo, `visible`) |
| `portfolio.js`     | Photo categories and optional photo details                      |
| `reels.js`         | Optional reel titles                                             |
| `testimonials.js`  | Google rating and review excerpts                                |
| `process.js`       | "How booking works" steps                                        |
| `faqs.js`          | Questions and answers                                            |
| `sections.js`      | Every section's heading and intro text                           |
| `navigation.js`    | Menu links                                                       |

Section order is the `SECTIONS` list in `src/App.jsx`.

## How the code is organised

```
src/
  data/            static content (what a backend will serve later)
  services/api.js  the only place content is requested; static now, backend later
  services/enquiry.js  contact form: WhatsApp now, also POST to backend later
  context/         ContentProvider + useContent('services') hook
  lib/media.js     turns media keys into URLs; supports a CDN via env
  components/
    layout/        Header, Footer, SmoothScroll, floating WhatsApp
    sections/      Hero, Selected, Services, Portfolio, Films, About, Process, Reviews, Faq, Contact
    ui/            Picture, Lightbox, Reveal, SplitWords, Counter, icons
scripts/optimize-media.mjs
```

Components never import from `src/data` directly. They call `useContent('<name>')`.

## Adding a backend later

1. Build an API that serves the same shapes as the files in `src/data`:

   | Method | Path            | Returns                                         |
   | ------ | --------------- | ----------------------------------------------- |
   | GET    | `/business`     | `business` object                               |
   | GET    | `/navigation`   | array                                           |
   | GET    | `/services`     | array                                           |
   | GET    | `/portfolio`    | `{ categories, items }`                         |
   | GET    | `/reels`        | array                                           |
   | GET    | `/testimonials` | `{ summary, items }`                            |
   | GET    | `/process`      | array                                           |
   | GET    | `/faqs`         | array                                           |
   | GET    | `/sections`     | object                                          |
   | POST   | `/enquiries`    | receives `{ name, phone, service, date, location, message, source }` |

   Photos can then be full objects instead of keys:
   `image: { url, width, height, blur? }`, `video: { url, previewUrl, posterUrl, width, height, duration }`.

2. Set `VITE_API_URL` in Vercel (Project → Settings → Environment Variables) and redeploy.

If the API is slow or down, the site falls back to the bundled data, so it never shows a blank page.
To move photos to a CDN, set `VITE_MEDIA_BASE_URL`. See `.env.example`.

## Deploying to Vercel

1. Push the whole project (with `frontend/` inside) to a GitHub repository.
2. In Vercel, "Add New Project" → import the repository.
3. Set **Root Directory** to `frontend`. Vercel then detects Vite:
   build command `npm run build`, output `dist`.
4. After connecting a domain, add a canonical link in `index.html` (there is a comment marking the spot).

`vercel.json` sets long-term caching for `/media` and `/assets`.

## Credits

Font: Familjen Grotesk (SIL Open Font License, see `src/styles/OFL.txt`).
Icons: Lucide. Photos and films: Himanshu Photography 25.
