import { create } from 'zustand'

// Shared handle to the CameraControls instance of the main explorer canvas.
export const camRef = { current: null }

const FADE_MS = 420

export const useStore = create((set, get) => ({
  // ── explorer state ──
  scene: 'exterior',
  view: 'overview',
  viewNonce: 0,
  tod: 'golden', // 'day' | 'golden' | 'night'
  explore: false, // true once the user takes control of the 3D view
  autoRotate: true,
  fading: false,
  selected: null, // item id shown in the info card
  hovered: null,
  inspect: null, // item id isolated in the 3D inspector
  heroVisible: true,
  ready: false,

  toggles: {
    wardrobeOpen: false,
    lampsOn: true,
    fireplaceOn: true,
    fridgeOpen: false,
    ovenOn: false,
    cooktopOn: false,
    nightstandOpen: false,
    coffeeOn: false,
  },

  // ── gallery snapshots (dataURLs rendered from the 3D scenes) ──
  shots: {},
  setShot: (key, url) => set((s) => ({ shots: { ...s.shots, [key]: url } })),

  bookRoom: null,
  setBookRoom: (id) => set({ bookRoom: id }),

  setReady: () => set({ ready: true }),
  setHeroVisible: (v) => set({ heroVisible: v }),
  setExplore: (v) => set({ explore: v, selected: v ? get().selected : null }),
  setTod: (tod) => set({ tod }),
  setAutoRotate: (v) => set({ autoRotate: v }),
  setHovered: (id) => set({ hovered: id }),
  select: (id) => set({ selected: id, explore: true }),
  toggle: (key) => set((s) => ({ toggles: { ...s.toggles, [key]: !s.toggles[key] } })),

  _fadeThen: (fn) => {
    if (get().fading) return
    set({ fading: true })
    setTimeout(() => {
      fn()
      setTimeout(() => set({ fading: false }), 160)
    }, FADE_MS)
  },

  variant: 'suite',
  goTo: (scene, view = 'overview', variant) => {
    const s = get()
    const v = variant || s.variant
    if (s.scene === scene && !s.inspect && v === s.variant) {
      set({ view, viewNonce: s.viewNonce + 1 })
      return
    }
    s._fadeThen(() =>
      set((st) => ({ scene, view, variant: v, inspect: null, selected: null, hovered: null, viewNonce: st.viewNonce + 1 })),
    )
  },

  setView: (view) => set((s) => ({ view, viewNonce: s.viewNonce + 1 })),
  resetView: () => set((s) => ({ viewNonce: s.viewNonce + 1 })),

  startInspect: (id) =>
    get()._fadeThen(() => set((s) => ({ inspect: id, hovered: null, explore: true, viewNonce: s.viewNonce + 1 }))),
  stopInspect: () => get()._fadeThen(() => set((s) => ({ inspect: null, viewNonce: s.viewNonce + 1 }))),
}))
