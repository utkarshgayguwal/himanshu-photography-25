import { ArrowUp } from 'lucide-react'
import { useContent } from '../../context/ContentProvider'
import { mailUrl, telUrl, whatsappUrl } from '../../lib/contact'
import InstagramIcon from '../ui/InstagramIcon'
import WhatsAppIcon from '../ui/WhatsAppIcon'
import Logo from './Logo'
import { useSmoothScroll } from './SmoothScroll'

export default function Footer() {
  const business = useContent('business')
  const navigation = useContent('navigation')
  const { scrollTo } = useSmoothScroll()
  const { contact, address, links } = business
  const go = (e, href) => {
    e.preventDefault()
    scrollTo(href)
  }

  return (
    <footer data-hide-floating className="border-t border-bone/10 bg-ink pt-16 pb-[max(2rem,env(safe-area-inset-bottom))] sm:pt-20">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="col-span-2 flex flex-col gap-5 sm:col-span-1">
          <Logo className="text-bone" />
          <p className="max-w-[32ch] text-bone-2">{business.intro}</p>
          <div className="flex gap-2">
            <a href={links.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="grid size-11 place-items-center rounded-full border border-bone/15 text-bone hover:bg-bone hover:text-ink">
              <InstagramIcon className="size-5" />
            </a>
            <a href={whatsappUrl(contact.whatsapp)} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="grid size-11 place-items-center rounded-full border border-bone/15 text-bone hover:bg-bone hover:text-ink">
              <WhatsAppIcon className="size-5" />
            </a>
          </div>
        </div>

        <nav aria-label="Footer">
          <p className="mb-4 text-mute">Explore</p>
          <ul className="flex flex-col gap-2.5">
            {navigation.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={(e) => go(e, item.href)} className="link-underline text-bone">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="order-last col-span-2 sm:order-none sm:col-span-1">
          <p className="mb-4 text-mute">Contact</p>
          <ul className="flex flex-col gap-2.5 text-bone">
            <li>
              <a href={telUrl(contact.phone)} className="link-underline">{contact.phoneDisplay}</a>
            </li>
            <li>
              <a href={mailUrl(contact.email)} className="link-underline break-all">{contact.email}</a>
            </li>
            <li className="text-bone-2">{contact.hours}</li>
          </ul>
        </div>

        <div>
          <p className="mb-4 text-mute">Based in</p>
          <address className="not-italic text-bone">
            <a href={links.googleMaps} target="_blank" rel="noreferrer" className="hover:underline hover:underline-offset-4">
              {address.line1}
              <br />
              {address.line2}
              <br />
              {address.district}, {address.state} {address.pin}
            </a>
          </address>
        </div>
      </div>

      <div className="container-x mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-bone/10 pt-6 text-[0.95rem] text-mute">
        <p>© {new Date().getFullYear()} {business.name}. Photos by {business.owner}.</p>
        <a href="#top" onClick={(e) => go(e, '#top')} className="inline-flex items-center gap-2 text-bone-2 hover:text-bone">
          Back to top <ArrowUp className="size-4" aria-hidden="true" />
        </a>
      </div>
    </footer>
  )
}
