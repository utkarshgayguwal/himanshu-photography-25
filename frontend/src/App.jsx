import { MotionConfig } from 'motion/react'
import { ContentProvider } from './context/ContentProvider'
import FloatingWhatsApp from './components/layout/FloatingWhatsApp'
import Footer from './components/layout/Footer'
import Header from './components/layout/Header'
import { SmoothScroll } from './components/layout/SmoothScroll'
import About from './components/sections/About'
import Contact from './components/sections/Contact'
import Faq from './components/sections/Faq'
import Films from './components/sections/Films'
import Hero from './components/sections/Hero'
import Portfolio from './components/sections/Portfolio'
import Process from './components/sections/Process'
import Reviews from './components/sections/Reviews'
import Selected from './components/sections/Selected'
import Services from './components/sections/Services'

// Page order. Add, remove or reorder sections here.
const SECTIONS = [Hero, Selected, Services, Portfolio, Films, About, Process, Reviews, Faq, Contact]

export default function App() {
  return (
    <ContentProvider>
      <MotionConfig reducedMotion="user">
        <SmoothScroll>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:bg-bone focus:px-4 focus:py-2 focus:text-ink">
            Skip to content
          </a>
          <Header />
          <main id="main">
            {SECTIONS.map((Section) => (
              <Section key={Section.name} />
            ))}
          </main>
          <Footer />
          <FloatingWhatsApp />
        </SmoothScroll>
      </MotionConfig>
    </ContentProvider>
  )
}
