import { lazy, Suspense, useEffect } from 'react'
import Hero from './components/Hero'
import Booking from './components/Booking'
import { Loader, Nav, About, Suites, Gallery, Amenities, Contact, Footer, WhatsAppFab } from './components/Sections'

const Snapshots = lazy(() => import('./three/Snapshots'))

function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        }),
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    const scan = () => document.querySelectorAll('.reveal:not(.in)').forEach((el) => io.observe(el))
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])
}

export default function App() {
  useReveal()
  return (
    <>
      <Loader />
      <Nav />
      <main>
        <Hero />
        <About />
        <Suites />
        <Gallery />
        <Amenities />
        <Booking />
        <Contact />
      </main>
      <Footer />
      <WhatsAppFab />
      <Suspense fallback={null}>
        <Snapshots />
      </Suspense>
    </>
  )
}
