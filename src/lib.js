import Lenis from 'lenis'

export const lenis = typeof window !== 'undefined' ? new Lenis({ autoRaf: true, lerp: 0.1, smoothWheel: true }) : null

export function scrollToId(id, opts = {}) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: id === 'top' ? 0 : -72, duration: 1.4, ...opts })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export function lockScroll(lock) {
  if (!lenis) return
  lock ? lenis.stop() : lenis.start()
  document.documentElement.classList.toggle('locked', lock)
}
