import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useStore, camRef } from '../store'
import { SCENES, SCENE_ORDER } from '../three/scenes'
import { ITEMS } from '../three/itemData'
import { HOTEL } from '../config'
import { scrollToId } from '../lib'
import * as I from './icons'

const Experience = lazy(() => import('../three/Experience'))

const SCENE_ICON = { exterior: I.IconBuilding, bedroom: I.IconBed, living: I.IconSofa, kitchen: I.IconKitchen }
const TODS = [
  ['day', 'Day', I.IconSun],
  ['golden', 'Golden hour', I.IconSunset],
  ['night', 'Night', I.IconMoon],
]

function InfoCard() {
  const selected = useStore((s) => s.selected)
  const inspect = useStore((s) => s.inspect)
  const toggles = useStore((s) => s.toggles)
  const { select, toggle, startInspect, stopInspect } = useStore.getState()
  const id = inspect || selected
  const item = id && ITEMS[id]
  if (!item) return null
  const a = item.action
  return (
    <aside className="info-card" key={id}>
      <button className="icon-btn close" onClick={() => (inspect ? stopInspect() : select(null))} aria-label="Close">
        <I.IconClose size={18} />
      </button>
      <p className="eyebrow">{inspect ? 'Inspecting · 360°' : SCENES[item.scene].label}</p>
      <h3>{item.name}</h3>
      <p className="blurb">{item.blurb}</p>
      <dl>
        {item.specs.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="row">
        {inspect ? (
          <button className="btn btn-ghost sm" onClick={stopInspect}>
            <I.IconArrowL size={16} /> Back to room
          </button>
        ) : (
          <button className="btn btn-gold sm" onClick={() => startInspect(id)}>
            <I.IconRotate size={16} /> Inspect 360°
          </button>
        )}
        {a && (
          <button className="btn btn-ghost sm" onClick={() => toggle(a.key)}>
            <I.IconSparkle size={16} /> {toggles[a.key] ? a.on : a.off}
          </button>
        )}
      </div>
      {inspect && <p className="hint-sm">Drag to rotate · scroll or pinch to zoom</p>}
    </aside>
  )
}

export default function Hero() {
  const ref = useRef()
  const scene = useStore((s) => s.scene)
  const view = useStore((s) => s.view)
  const tod = useStore((s) => s.tod)
  const explore = useStore((s) => s.explore)
  const fading = useStore((s) => s.fading)
  const inspect = useStore((s) => s.inspect)
  const autoRotate = useStore((s) => s.autoRotate)
  const { goTo, setTod, setExplore, setView, resetView, setAutoRotate, setHeroVisible } = useStore.getState()
  const [hint, setHint] = useState(false)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setHeroVisible(e.isIntersecting), { threshold: 0.02 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [setHeroVisible])

  useEffect(() => {
    if (!explore) return
    setHint(true)
    const t = setTimeout(() => setHint(false), 5200)
    return () => clearTimeout(t)
  }, [explore])

  const zoom = (dir) => {
    const c = camRef.current
    if (!c) return
    if (!explore) setExplore(true)
    c.dolly(dir * c.distance * 0.28, true)
  }
  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else ref.current.requestFullscreen?.().catch(() => {})
  }

  const cfg = SCENES[scene]

  return (
    <section id="top" ref={ref} className={'hero' + (explore ? ' exploring' : '')} data-lenis-prevent={explore ? '' : undefined}>
      <div className="canvas-wrap">
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      </div>
      <div className={'fade' + (fading ? ' on' : '')}>
        <span>{HOTEL.shortName}</span>
      </div>
      <div className="hero-shade" />

      {/* headline */}
      <div className={'hero-copy' + (explore ? ' hide' : '')}>
        <p className="eyebrow">Coastal Bay · Est. 2026</p>
        <h1>
          Where the coast
          <br />
          meets <em>quiet luxury.</em>
        </h1>
        <p className="lead">
          Step inside {HOTEL.name} before you arrive. Walk the suites, settle into the lounge and open every wardrobe — all
          in real-time 3D.
        </p>
        <div className="row">
          <button className="btn btn-gold" onClick={() => setExplore(true)}>
            <I.IconCube size={18} /> Explore in 3D
          </button>
          <button className="btn btn-ghost" onClick={() => scrollToId('booking')}>
            <I.IconCalendar size={18} /> Check availability
          </button>
        </div>
      </div>

      {/* time of day */}
      <div className="tod" role="group" aria-label="Time of day">
        {TODS.map(([k, label, Ic]) => (
          <button key={k} className={tod === k ? 'on' : ''} onClick={() => setTod(k)} title={label} aria-pressed={tod === k}>
            <Ic size={16} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {explore && (
        <button className="exit-3d" onClick={() => setExplore(false)}>
          <I.IconClose size={16} /> Exit 3D
        </button>
      )}

      {/* tool rail */}
      <div className="rail">
        <button className="icon-btn" onClick={() => zoom(1)} title="Zoom in" aria-label="Zoom in">
          <I.IconPlus size={18} />
        </button>
        <button className="icon-btn" onClick={() => zoom(-1)} title="Zoom out" aria-label="Zoom out">
          <I.IconMinus size={18} />
        </button>
        <button className="icon-btn" onClick={resetView} title="Reset view" aria-label="Reset view">
          <I.IconReset size={18} />
        </button>
        <button
          className={'icon-btn' + (autoRotate ? ' on' : '')}
          onClick={() => setAutoRotate(!autoRotate)}
          title={autoRotate ? 'Stop rotation' : 'Auto-rotate'}
          aria-label="Toggle auto-rotate"
        >
          {autoRotate ? <I.IconPause size={18} /> : <I.IconRotate size={18} />}
        </button>
        <button className="icon-btn" onClick={fullscreen} title="Fullscreen" aria-label="Fullscreen">
          <I.IconExpand size={18} />
        </button>
      </div>

      {/* views + scenes */}
      <div className="dock">
        {!inspect && (
          <div className={'views' + (explore ? ' on' : '')}>
            {Object.entries(cfg.views).map(([k, v]) => (
              <button key={k} className={view === k ? 'on' : ''} onClick={() => (setExplore(true), setView(k))}>
                {v.label}
              </button>
            ))}
          </div>
        )}
        <nav className="scenes" aria-label="Spaces">
          {SCENE_ORDER.map((k) => {
            const Ic = SCENE_ICON[k]
            return (
              <button key={k} className={scene === k && !inspect ? 'on' : ''} onClick={() => goTo(k)}>
                <Ic size={18} />
                <span>{SCENES[k].label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      <div className={'hint' + (hint ? ' on' : '')}>
        <I.IconHand size={16} /> Drag to rotate · Scroll or pinch to zoom · Tap furniture to explore
      </div>

      {!explore && (
        <button className="scroll-cue" onClick={() => scrollToId('about')} aria-label="Scroll to content">
          <span>Scroll</span>
          <I.IconArrowDown size={16} />
        </button>
      )}
      <InfoCard />
    </section>
  )
}
