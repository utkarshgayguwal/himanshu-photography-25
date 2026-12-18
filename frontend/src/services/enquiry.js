// Booking enquiries.
// Today: the form opens WhatsApp with the message filled in.
// With a backend (VITE_API_URL): the enquiry is also POSTed to /enquiries so it is saved.
// WhatsApp is opened first, straight from the click, so browsers never block it as a pop-up.

import { hasBackend, request } from './api'
import { whatsappUrl } from '../lib/contact'

/**
 * @typedef {Object} Enquiry
 * @property {string} name
 * @property {string} phone
 * @property {string} service   e.g. "Weddings & engagements"
 * @property {string} [date]    yyyy-mm-dd
 * @property {string} [location]
 * @property {string} [message]
 */

export function validateEnquiry(values) {
  const errors = {}
  if (!values.name?.trim()) errors.name = 'Please enter your name.'
  const digits = (values.phone || '').replace(/\D/g, '')
  if (digits.length < 10) errors.phone = 'Please enter a 10-digit mobile number.'
  if (!values.service) errors.service = 'Please choose what you need.'
  return errors
}

export function formatEnquiryMessage(values, greetingName = '') {
  const date = values.date
    ? new Date(`${values.date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : ''
  const lines = [
    `Hi${greetingName ? ` ${greetingName}` : ''}, I'd like to book a shoot.`,
    '',
    `Name: ${values.name.trim()}`,
    `Phone: ${values.phone.trim()}`,
    `Service: ${values.service}`,
  ]
  if (date) lines.push(`Date: ${date}`)
  if (values.location?.trim()) lines.push(`Location: ${values.location.trim()}`)
  if (values.message?.trim()) lines.push('', values.message.trim())
  return lines.join('\n')
}

export const enquiryWhatsappUrl = (values, number, greetingName) => whatsappUrl(number, formatEnquiryMessage(values, greetingName))

/** Saves the enquiry when a backend exists. Resolves to true if it was saved. Never throws. */
export async function saveEnquiry(values) {
  if (!hasBackend) return false
  try {
    await request('/enquiries', { method: 'POST', body: { ...values, source: 'website' } })
    return true
  } catch (error) {
    if (import.meta.env.DEV) console.warn('[enquiry] Not saved:', error.message)
    return false
  }
}
