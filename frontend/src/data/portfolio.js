// Portfolio = every photo found by `npm run media`, grouped by its folder in /images.
//
// To add photos:     drop them in images/<category>/ and run `npm run media`. That's it.
// To add a category: create a new folder in /images. It appears as a new filter tab automatically.
// Everything below is optional polish: order and names of categories, alt text, featured photos.
//
// When the backend exists, GET /portfolio returns { categories, items } in the shape buildPortfolio() makes,
// and this file is no longer used.

import manifest from './generated/media-manifest.json'

/** Display order and names for folders. Folders not listed here still show, after these, with a name made from the folder. */
export const categoryLabels = {
  wedding: 'Wedding',
  'pre-wedding': 'Pre-wedding',
  bridal: 'Bridal',
  'haldi-mehendi': 'Haldi & Mehendi',
  portraits: 'Portraits',
  'baby-family': 'Baby & Family',
}

/** Folders used elsewhere on the site (founder photo, service photos) that should not appear in the portfolio. */
export const hiddenCategories = ['about', 'drone']

/** How many photos per category go into the "favourite frames" strip when none are marked featured. */
export const featuredPerCategory = 2

/**
 * Optional details per photo, keyed by "<folder>/<file name without extension>".
 * alt: what the photo shows (for screen readers and Google). Without it a generic description is used.
 * featured: true to put it in the "favourite frames" strip near the top of the page,
 *   or a number to also fix its place there (4 = fourth). The rest fill the other places in order.
 * hidden: true to keep it out of the portfolio without deleting the file.
 * Entries for photos that no longer exist are ignored.
 */
export const photoDetails = {
  'wedding/wedding-01': { alt: 'Bride in a red lehenga smiling at the groom during the ceremony', featured: 4 },
  'wedding/wedding-02': { alt: 'Couple feeding each other cake on a gold and white stage' },
  'wedding/wedding-03': { alt: 'Bride and groom face to face under warm red studio light' },
  'wedding/wedding-04': { alt: 'Groom in a white sherwani and turban with the bride in a garden' },
  'wedding/wedding-05': { alt: 'Newly married couple walking hand in hand beside a white building' },
  'wedding/wedding-06': { alt: 'Groom walking in through cold fireworks at his wedding entry', featured: true },
  'wedding/wedding-07': { alt: 'Bride and groom walking together under the trees, wearing garlands' },
  'wedding/wedding-08': { alt: 'Bride and groom smiling close together, wearing rose garlands', featured: 1 },

  'pre-wedding/pre-wedding-01': { alt: 'Couple embracing inside a carved heritage stone arch', featured: true },
  'pre-wedding/pre-wedding-02': { alt: 'Couple leaning on a motorbike beside a misty lake' },
  'pre-wedding/pre-wedding-03': { alt: 'Couple in white standing on the steps of a lake under a tree' },
  'pre-wedding/pre-wedding-04': { alt: 'Couple sitting together in an old temple doorway', featured: true },
  'pre-wedding/pre-wedding-05': { alt: 'Couple smiling cheek to cheek in festive outfits' },
  'pre-wedding/pre-wedding-06': { alt: 'Couple in lavender outfits embracing under red light' },
  'pre-wedding/pre-wedding-07': { alt: 'Woman twirling by a lake while her partner watches', featured: true },
  'pre-wedding/pre-wedding-08': { alt: 'Woman in a pink saree and sunglasses spinning on a field' },
  'pre-wedding/pre-wedding-09': { alt: 'Black and white portrait of a couple in wedding clothes' },
  'pre-wedding/pre-wedding-10': { alt: 'Couple resting their foreheads together, eyes closed' },

  'bridal/bridal-01': { alt: 'Bridal lehenga layout with a bride standing in an arched window' },
  'bridal/bridal-02': { alt: 'Bride in a maroon lehenga standing in front of a glowing arched window' },
  'bridal/bridal-03': { alt: 'Woman in a green Paithani saree holding a garland against a red backdrop' },
  'bridal/bridal-04': { alt: 'Bride lifting a red veil under a single spotlight', featured: true },
  'bridal/bridal-05': { alt: 'Bride in a pink lehenga on a dark indoor set' },
  'bridal/bridal-06': { alt: 'Woman in a navy nauvari saree in front of dark curtains' },
  'bridal/bridal-07': { alt: 'Bride in yellow at her haldi with red colour falling around her', featured: true },
  'bridal/bridal-08': { alt: 'Bride in a pink lehenga standing in a red arched doorway', featured: true },

  'haldi-mehendi/haldi-mehendi-01': { alt: 'Woman in a pink saree and sunglasses sitting at her haldi' },
  'haldi-mehendi/haldi-mehendi-02': { alt: 'Bride in a green lehenga on a yellow sofa at her mehendi' },
  'haldi-mehendi/haldi-mehendi-03': { alt: 'Bride showing her mehendi-covered hands' },
  'haldi-mehendi/haldi-mehendi-04': { alt: 'Close-up of detailed bridal mehendi on both hands' },
  'haldi-mehendi/haldi-mehendi-05': { alt: 'Bride in yellow sitting inside a flower ring at her haldi', featured: true },
  'haldi-mehendi/haldi-mehendi-06': { alt: 'Smiling bride holding up her mehendi hands' },

  'portraits/portraits-01': { alt: 'Woman in a white saree with traditional jewellery in a garden' },
  'portraits/portraits-02': { alt: 'Woman in a pink silk saree smiling in a park' },
  'portraits/portraits-03': { alt: 'Woman in an orange saree among palm leaves' },
  'portraits/portraits-04': { alt: 'Woman in a blue saree with hills behind her', featured: true },
  'portraits/portraits-05': { alt: 'Woman in a blue saree leaning against a tree trunk' },
  'portraits/portraits-06': { alt: 'Woman in an orange saree with her eyes closed, wearing silver jewellery' },
  'portraits/portraits-07': { alt: 'Bride smiling under a sheer pink dupatta in warm light' },

  'baby-family/baby-family-01': { alt: 'Little boy in a blue suit sitting on a white fluffy set' },
  'baby-family/baby-family-02': { alt: 'Baby girl in a flower crown on a decorated set with fairy lights', featured: true },
  'baby-family/baby-family-03': { alt: 'Little boy in a blue suit surrounded by white and pink flowers' },
  'baby-family/baby-family-04': { alt: 'Father lifting his baby son into the air at home' },
  'baby-family/baby-family-05': { alt: 'Baby girl in a red dress lying on an ornate cradle cloth' },
  'baby-family/baby-family-06': { alt: 'Baby holding a colourful umbrella on a flower set' },
  'baby-family/baby-family-07': { alt: 'Mother holding her toddler’s hands on the grass' },
}

const titleCase = (slug) => slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

/** Builds { categories, items } from the media manifest plus the optional settings above. */
export function buildPortfolio(media = manifest) {
  const entries = Object.entries(media.images ?? {}).filter(([key, m]) => {
    const category = m.category ?? key.split('/')[0]
    return !hiddenCategories.includes(category) && !photoDetails[key]?.hidden
  })

  const folders = [...new Set(entries.map(([key, m]) => m.category ?? key.split('/')[0]))]
  const known = Object.keys(categoryLabels).filter((id) => folders.includes(id))
  const extra = folders.filter((id) => !(id in categoryLabels)).sort()
  const categories = [...known, ...extra].map((id) => ({ id, label: categoryLabels[id] ?? titleCase(id) }))
  const labelOf = Object.fromEntries(categories.map((c) => [c.id, c.label]))

  const items = categories.flatMap(({ id }) =>
    entries
      .filter(([key, m]) => (m.category ?? key.split('/')[0]) === id)
      .map(([key], i) => ({
        id: key.replace('/', '--'),
        category: id,
        image: key,
        alt: photoDetails[key]?.alt ?? `${labelOf[id]} photo ${i + 1} by Himanshu Photography 25`,
        featured: Boolean(photoDetails[key]?.featured),
        featuredAt: Number.isInteger(photoDetails[key]?.featured) ? photoDetails[key].featured : undefined,
      })),
  )

  // No photos marked featured in a category? Use its first few so new categories still show up top.
  for (const { id } of categories) {
    const inCategory = items.filter((it) => it.category === id)
    if (!inCategory.some((it) => it.featured)) inCategory.slice(0, featuredPerCategory).forEach((it) => (it.featured = true))
  }

  return { categories, items }
}
