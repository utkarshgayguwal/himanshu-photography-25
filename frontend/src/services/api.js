// The only place the site asks for content.
//
// Today: no VITE_API_URL, so every call resolves with the static data in src/data.
// Later: set VITE_API_URL and the same functions fetch from the backend instead.
// If the backend is down or returns an error, the static data is used so the site never breaks.
//
// Backend contract (all GET, JSON, same shapes as the files in src/data):
//   GET  {API}/business       -> business
//   GET  {API}/navigation     -> navigation[]
//   GET  {API}/services       -> services[]
//   GET  {API}/portfolio      -> { categories[], items[] }
//   GET  {API}/reels          -> reels[]
//   GET  {API}/testimonials   -> { summary, items[] }
//   GET  {API}/process        -> steps[]
//   GET  {API}/faqs           -> faqs[]
//   GET  {API}/sections       -> section headings and intros
//   POST {API}/enquiries      -> body: enquiry (see services/enquiry.js), returns { id }

import { staticContent } from '../data'

export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
export const hasBackend = Boolean(API_URL)

const TIMEOUT_MS = 8000

export async function request(path, { method = 'GET', body, signal } = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  signal?.addEventListener('abort', () => controller.abort(), { once: true })
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })
    if (!res.ok) throw new Error(`${method} ${path} failed with ${res.status}`)
    return res.status === 204 ? null : await res.json()
  } finally {
    clearTimeout(timer)
  }
}

async function load(resource, signal) {
  const fallback = staticContent[resource]
  if (!hasBackend) return fallback
  try {
    return (await request(`/${resource}`, { signal })) ?? fallback
  } catch (error) {
    if (import.meta.env.DEV) console.warn(`[api] Using static ${resource}:`, error.message)
    return fallback
  }
}

export const RESOURCES = Object.keys(staticContent)

export const getResource = (resource, signal) => load(resource, signal)

export async function getAllContent(signal) {
  const entries = await Promise.all(RESOURCES.map(async (r) => [r, await load(r, signal)]))
  return Object.fromEntries(entries)
}
