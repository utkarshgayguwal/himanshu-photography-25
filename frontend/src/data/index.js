// Static content used until the backend exists. src/services/api.js reads from here
// when VITE_API_URL is not set, and falls back to it if the API is unreachable.
import { business } from './business'
import { navigation } from './navigation'
import { services } from './services'
import { buildPortfolio } from './portfolio'
import { buildReels } from './reels'
import { reviewSummary, testimonials } from './testimonials'
import { processSteps } from './process'
import { faqs } from './faqs'
import { sections } from './sections'

export const staticContent = {
  business,
  navigation,
  services,
  portfolio: buildPortfolio(),
  reels: buildReels(),
  testimonials: { summary: reviewSummary, items: testimonials },
  process: processSteps,
  faqs,
  sections,
}
