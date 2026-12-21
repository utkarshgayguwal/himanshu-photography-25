import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react'
import { useId, useState } from 'react'
import { useContent } from '../../context/ContentProvider'
import { mailUrl, telUrl, whatsappUrl } from '../../lib/contact'
import { enquiryWhatsappUrl, saveEnquiry, validateEnquiry } from '../../services/enquiry'
import Reveal from '../ui/Reveal'
import SplitWords from '../ui/SplitWords'
import InstagramIcon from '../ui/InstagramIcon'
import WhatsAppIcon from '../ui/WhatsAppIcon'

const EMPTY = { name: '', phone: '', service: '', date: '', location: '', message: '' }

function Field({ label, error, optional, children, id }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[0.98rem] text-bone-2">
        {label}
        {optional && <span className="text-mute"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-[0.95rem] text-[#f08a7c]">
          {error}
        </p>
      )}
    </div>
  )
}

const inputClass =
  'w-full min-h-12 rounded-none border-0 border-b border-bone/25 bg-transparent px-0 py-2.5 text-[1.08rem] text-bone placeholder:text-mute/70 transition-colors focus:border-bone focus:outline-none focus-visible:outline-none aria-[invalid=true]:border-[#f08a7c]'

export default function Contact() {
  const business = useContent('business')
  const services = useContent('services').filter((s) => s.visible !== false)
  const copy = useContent('sections').contact
  const { contact, address, links } = business
  const uid = useId()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const today = new Date().toISOString().slice(0, 10)

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }))
  }

  const submit = (e) => {
    e.preventDefault()
    const found = validateEnquiry(values)
    setErrors(found)
    if (Object.keys(found).length) {
      document.getElementById(`${uid}-${Object.keys(found)[0]}`)?.focus()
      return
    }
    window.open(enquiryWhatsappUrl(values, contact.whatsapp, business.shortName), '_blank', 'noopener')
    saveEnquiry(values)
    setSent(true)
  }

  const fieldProps = (key) => ({
    id: `${uid}-${key}`,
    name: key,
    value: values[key],
    onChange: set(key),
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `${uid}-${key}-error` : undefined,
  })

  const details = [
    { icon: Phone, label: 'Call', value: contact.phoneDisplay, href: telUrl(contact.phone) },
    { icon: WhatsAppIcon, label: 'WhatsApp', value: contact.phoneDisplay, href: whatsappUrl(contact.whatsapp), external: true },
    { icon: Mail, label: 'Email', value: contact.email, href: mailUrl(contact.email, 'Shoot enquiry') },
    { icon: InstagramIcon, label: 'Instagram', value: links.instagramHandle, href: links.instagram, external: true },
    { icon: MapPin, label: 'Based in', value: `${address.line1}, ${address.line2}, ${address.district} ${address.pin}`, href: links.googleMaps, external: true },
    { icon: Clock, label: 'Availability', value: contact.hours },
  ]

  return (
    <section id="contact" data-hide-floating aria-labelledby="contact-title" className="section-y relative overflow-hidden bg-ink">
      <div aria-hidden="true" className="glow pointer-events-none absolute -bottom-1/3 -left-1/4 h-[60%] w-[60%] rounded-full bg-sindoor/12 blur-[140px]" />
      {/* Heading on the left, form on the right (stacked on phones and tablets) */}
      <div className="container-x relative grid gap-12 sm:gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-[clamp(3rem,6vw,7rem)]">
        <div>
          <SplitWords id="contact-title" text={copy.heading} className="display-xl max-w-[9ch] text-bone lg:text-[clamp(3.8rem,6.6vw,7.5rem)]" />
          <Reveal as="p" className="lead mt-6 max-w-[34ch] text-bone-2 sm:mt-8">
            {copy.intro}
          </Reveal>
        </div>

        <Reveal>
          <AnimatePresence mode="wait" initial={false}>
            {sent ? (
              <motion.div
                key="sent"
                role="status"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-start gap-6 border-t border-bone/15 pt-8"
              >
                <p className="text-[clamp(1.4rem,2.4vw,2rem)] leading-tight tracking-[-0.02em] text-bone">Thank you, {values.name.trim().split(' ')[0]}.</p>
                <p className="max-w-[46ch] text-bone-2">{copy.success}</p>
                <div className="flex flex-wrap gap-3">
                  <a href={enquiryWhatsappUrl(values, contact.whatsapp, business.shortName)} target="_blank" rel="noreferrer" className="btn">
                    <WhatsAppIcon className="size-[1.1rem]" /> Open WhatsApp again
                  </a>
                  <button
                    type="button"
                    className="btn btn-ghost text-bone"
                    onClick={() => {
                      setValues(EMPTY)
                      setSent(false)
                    }}
                  >
                    Send another
                  </button>
                  <a href={telUrl(contact.phone)} className="btn btn-ghost text-bone">
                    Call {contact.phoneDisplay}
                  </a>
                </div>
              </motion.div>
            ) : (
              <motion.form key="form" noValidate onSubmit={submit} exit={{ opacity: 0 }} className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
                <Field label="Your name" error={errors.name} id={`${uid}-name`}>
                  <input {...fieldProps('name')} autoComplete="name" className={inputClass} />
                </Field>
                <Field label="Mobile number" error={errors.phone} id={`${uid}-phone`}>
                  <input {...fieldProps('phone')} type="tel" inputMode="tel" autoComplete="tel" className={inputClass} />
                </Field>
                <Field label="What do you need?" error={errors.service} id={`${uid}-service`}>
                  <select {...fieldProps('service')} className={`${inputClass} appearance-none bg-[length:1.1rem] bg-[right_0.1rem_center] bg-no-repeat`} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23cdbfae' stroke-width='1.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}>
                    <option value="" disabled className="bg-ink-2">
                      Choose one
                    </option>
                    {services.map((s) => (
                      <option key={s.id} value={s.title} className="bg-ink-2">
                        {s.title}
                      </option>
                    ))}
                    <option value="Something else" className="bg-ink-2">
                      Something else
                    </option>
                  </select>
                </Field>
                <Field label="Date" optional id={`${uid}-date`}>
                  <input {...fieldProps('date')} type="date" min={today} className={`${inputClass} [color-scheme:dark]`} />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Venue or town" optional id={`${uid}-location`}>
                    <input {...fieldProps('location')} autoComplete="address-level2" className={inputClass} />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Anything else we should know" optional id={`${uid}-message`}>
                    <textarea {...fieldProps('message')} rows={3} className={`${inputClass} resize-y`} />
                  </Field>
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:col-span-2">
                  <button type="submit" className="btn">
                    <WhatsAppIcon className="size-[1.15rem]" />
                    {copy.submit}
                  </button>
                  <a href={telUrl(contact.phone)} className="link-underline text-bone">
                    or call {contact.phoneDisplay}
                  </a>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </Reveal>
      </div>

      {/* Contact details and map: switched off with sections.contact.showDetails */}
      {copy.showDetails && (
        <div className="container-x relative mt-20 grid gap-10 lg:grid-cols-2 lg:gap-[clamp(3rem,6vw,7rem)]">
          <ul className="grid content-start gap-6 sm:grid-cols-2">
            {details.map(({ icon: IconC, label, value, href, external }, i) => {
              const inner = (
                <>
                  <IconC className="mt-0.5 size-5 shrink-0 text-zari" aria-hidden="true" strokeWidth={1.5} />
                  <span className="min-w-0">
                    <span className="block text-[0.95rem] text-mute">{label}</span>
                    <span className="block break-words text-bone">{value}</span>
                  </span>
                </>
              )
              return (
                <Reveal as="li" key={label} delay={i * 0.04}>
                  {href ? (
                    <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} className="group flex gap-3 hover:[&_span_span:last-child]:underline hover:[&_span_span:last-child]:underline-offset-4">
                      {inner}
                    </a>
                  ) : (
                    <div className="flex gap-3">{inner}</div>
                  )}
                </Reveal>
              )
            })}
          </ul>

          <Reveal className="relative overflow-hidden">
            <iframe
              title={`Map showing ${business.name}`}
              src={links.mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="aspect-[4/3] w-full border-0 grayscale-[0.85] invert-[0.92] hue-rotate-180 contrast-[0.9] sm:aspect-[16/10]"
            />
            <a href={links.googleMaps} target="_blank" rel="noreferrer" className="btn btn-light absolute right-3 bottom-3 min-h-11 px-4 text-[0.95rem]">
              Directions <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </Reveal>
        </div>
      )}
    </section>
  )
}
