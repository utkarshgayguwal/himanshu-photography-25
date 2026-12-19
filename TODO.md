# To-do and checklist

Tick items with `[x]` as they're done. Paths are relative to the project root.

## Contact and business details

- [ ] **Change the email to Himanshu's own.** Two places:
  - `frontend/src/data/business.js` → `contact.email`
  - `frontend/index.html` → `"email"` in the Google structured data (`application/ld+json`)
- [ ] **Decide the copyright line in the footer.** Today it reads
  `© <year> Himanshu Photography 25. Photos by Himanshu Gayguwal.` The year updates by itself.
  Edit `frontend/src/components/layout/Footer.jsx` (line with `©`) to change the wording or add a "Website by …" credit.
- [ ] Update the stats now and then (Google rating, review count, Instagram posts, years in business):
  `frontend/src/data/business.js` → `stats`. Also `aggregateRating` in `frontend/index.html`.
- [ ] Add new Google reviews to `frontend/src/data/testimonials.js` and update `reviewSummary.count`.

## Content to confirm with Himanshu

- [ ] About text: `frontend/src/data/business.js` → `about`
- [ ] Booking steps: `frontend/src/data/process.js`
- [ ] FAQ answers (travel, albums, drone permissions): `frontend/src/data/faqs.js`
- [ ] Review excerpts were shortened and lightly corrected. Check against Google if they should be word-for-word:
  `frontend/src/data/testimonials.js`
- [ ] Services list and which ones are visible (`visible: false` hides one): `frontend/src/data/services.js`

## Photos and videos

- [x] Replace the three sideways reels with vertical versions.
- [ ] To add or swap reels later: put the raw video in `frontend/reels/` (not `public/media/reels/`),
  remove the old raw file from `frontend/reels/`, then run `npm run media`.
- [ ] Give new reels titles in `frontend/src/data/reels.js` → `reelDetails` (optional).
- [ ] Replace the drone photo with a larger one (1200px+) of your own drone, or of an aerial shot.
  The current one (`frontend/images/drone/drone.webp`, 600×600) looks like a manufacturer photo.
- [ ] Add alt text for new photos in `frontend/src/data/portfolio.js` → `photoDetails` (optional but good for Google).
- [ ] Consider shorter cuts of the long reels (largest is 18 MB) so they load faster on mobile data.
- [ ] Logo: replace the text logo when a logo file exists: `frontend/src/components/layout/Logo.jsx`.

## Launch

- [ ] Buy a domain (e.g. from GoDaddy, Hostinger or Namecheap).
- [ ] Connect the domain in Vercel (Project → Settings → Domains), then add the canonical link in
  `frontend/index.html` (comment marks the spot).
- [ ] Replace the Grexa website link on the Google Business Profile with this site, and add it to the Instagram bio.
  The `*.vercel.app` address works until the domain is ready; switch to the domain once it's live.
- [ ] Test the contact form on a real phone: it should open WhatsApp with the message filled in.
- [ ] Check the link preview by sending the site link on WhatsApp (uses `frontend/public/og-image.jpg`).

## Design ideas (after launch)

- [x] Try a serif for the hero name only, to match the thin serif titles on his Instagram.
  Done with Cormorant Garamond 500 (`@fontsource/cormorant-garamond`). Italiana is the alternative to compare.
  Keep Familjen Grotesk everywhere else. Self-host the font like `frontend/src/styles/font.css`
  and add a fallback (`Georgia, serif`). Note: neither font covers Devanagari.
  Comparison image: `~/Downloads/himanshu-site-comparison/font-comparison.jpg`
- [ ] Test the hero name with all three fonts on the real site (phone, tablet, laptop) and pick one:
  - [x] Cormorant Garamond (current)
  - [ ] Italiana
  - [ ] Playfair Display
  To swap: `npm i @fontsource/<font-name>` in `frontend/`, then change the `@import` and `--font-display`
  lines in `frontend/src/styles/index.css`. Check the name isn't clipped and still fits on a 320px phone.

## Backend (later)

- [ ] Create `backend/` beside `frontend/` with its own `package.json`.
- [ ] Serve the endpoints listed in `frontend/README.md` → "Adding a backend later".
- [ ] Save enquiries from `POST /enquiries`.
- [ ] Set `VITE_API_URL` in Vercel and redeploy.
- [ ] Optional: move photos and reels to a CDN and set `VITE_MEDIA_BASE_URL`.
