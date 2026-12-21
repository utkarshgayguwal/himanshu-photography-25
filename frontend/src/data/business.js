// Business details shown across the site.
// When the backend exists, GET /business should return this same shape.

export const business = {
  name: 'Himanshu Photography 25',
  shortName: 'Himanshu',
  owner: 'Himanshu Gayguwal',
  role: 'Photographer & filmmaker',
  tagline: 'Wedding, pre-wedding and portrait photographer based in Gadchandur, Chandrapur',
  intro:
    'Candid weddings, pre-wedding shoots, bridal portraits, baby shoots, cinematic reels and drone coverage. Based in Gadchandur, shooting across Chandrapur district and beyond.',

  contact: {
    phone: '+919096137494',
    phoneDisplay: '+91 90961 37494',
    whatsapp: '919096137494', // country code + number, no "+" or spaces
    email: 'utkarshgayguwal@gmail.com',
    hours: 'Available 24/7 for calls, WhatsApp and bookings',
  },

  address: {
    line1: 'Ward No. 1, Dhumne Layout',
    line2: 'Thutra Road, Gadchandur',
    city: 'Gadchandur',
    district: 'Chandrapur',
    state: 'Maharashtra',
    pin: '442908',
  },

  links: {
    instagram: 'https://www.instagram.com/himanshu_photography_25/',
    instagramHandle: '@himanshu_photography_25',
    googleMaps: 'https://www.google.com/maps/search/?api=1&query=Himanshu+Photography+25+Gadchandur',
    googleReviews: 'https://www.google.com/search?q=Himanshu+Photography+25+Gadchandur#lrd',
    mapEmbed: 'https://maps.google.com/maps?q=Himanshu%20Photography%2025%2C%20Gadchandur&z=15&output=embed',
  },

  // Facts from the Google Business profile and Instagram (December 2026). Update as they grow.
  stats: [
    { value: 5.0, decimals: 1, suffix: '', label: 'Google rating' },
    { value: 171, decimals: 0, suffix: '', label: 'Google reviews' },
    { value: 1100, decimals: 0, suffix: '+', label: 'Instagram posts' },
    { value: 3, decimals: 0, suffix: '+', label: 'Years in business' },
  ],

  // Image keys refer to files processed by `npm run media` (see src/lib/media.js).
  heroImage: 'bridal/bridal-08',
  heroImageAlt: 'Bride in a pink lehenga standing in a red arched doorway',
  founderImage: 'about/about-03',
  founderImageAlt: 'Himanshu Gayguwal holding a camera on a gimbal',
  // Photo on the card WhatsApp and Facebook show for a shared link. Run `npm run media` after changing it.
  // The card is wide, so tall photos are cropped: shareFocus picks which part is kept, 0 = top, 1 = bottom.
  shareImage: 'about/about-03',
  shareFocus: 0.55,

  about: {
    heading: 'The person behind the camera',
    paragraphs: [
      'Himanshu Gayguwal runs Himanshu Photography 25 from Gadchandur. He shoots weddings the way families remember them: the rituals, the people, and the small moments between them.',
      'Most of his work is candid. He keeps the day relaxed, guides you when a portrait needs it, and stays out of the way when it doesn’t. After the shoot, each photo and reel is edited by hand.',
      'Clients mention his patience and his friendly nature as often as they mention the photos.',
    ],
    quote: {
      text: 'He doesn’t treat you like a photographer. He treats you like a brother.',
      author: 'Vivek Barsagade, Google review',
    },
  },

  pricingNote:
    'Every shoot is quoted separately. The price depends on the season, the location and the services you need.',
}
