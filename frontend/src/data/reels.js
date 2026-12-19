// Films & reels = every video found by `npm run media` in /reels.
//
// To add one: drop the video in /reels and run `npm run media`. It appears automatically,
// vertical or landscape, with its length and poster frame worked out for you.
// Titles below are optional. Without one, a video is shown as "Reel".
//
// When the backend exists, GET /reels returns the array buildReels() makes, and this file is no longer used.

import manifest from './generated/media-manifest.json'

/**
 * Optional details per video, keyed by the file name without extension (lower case, spaces as dashes).
 * title, category: shown on the card. order: lower numbers first (default: newest file name last).
 * hidden: true to keep a video off the site without deleting it.
 */
export const reelDetails = {
  'video-85386': { title: 'Haldi celebration', category: 'Reel', order: 1 },
  'video-91448': { title: 'First birthday shoot', category: 'Reel', order: 2 },
  'video-62068': { title: 'Saree portrait shoot', category: 'Reel', order: 3 },
  'video-93792': { title: 'Lehenga shoot at the pavilion', category: 'Reel', order: 4 },
  'video-91800': { title: 'Engagement ceremony', category: 'Event film', order: 5 },
}

export function buildReels(media = manifest) {
  return Object.keys(media.reels ?? {})
    .filter((name) => !reelDetails[name]?.hidden)
    .map((name, i) => ({
      id: name,
      video: name,
      title: reelDetails[name]?.title ?? 'Reel',
      category: reelDetails[name]?.category ?? (media.reels[name].orientation === 'landscape' ? 'Film' : 'Reel'),
      order: reelDetails[name]?.order ?? 1000 + i,
    }))
    .sort((a, b) => a.order - b.order)
}
