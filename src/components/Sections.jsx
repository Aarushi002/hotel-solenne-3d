import { useEffect, useState, useCallback } from 'react'
import { useStore } from '../store'
import { HOTEL, ROOMS, formatMoney, waLink } from '../config'
import { GALLERY } from '../three/Snapshots'
import { scrollToId, lockScroll } from '../lib'
import * as I from './icons'

const VARIANT = { deluxe: 'deluxe', premier: 'premier', suite: 'suite', penthouse: 'penthouse' }

export function Loader() {
  const ready = useStore((s) => s.ready)
  const [gone, setGone] = useState(false)
  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => setGone(true), 1100)
    return () => clearTimeout(t)
  }, [ready])
  if (gone) return null
  return (
    <div className={'loader' + (ready ? ' out' : '')}>
      <div className="mono">S</div>
      <p>{HOTEL.name}</p>
      <div className="bar">
        <i />
      </div>
      <small>Preparing your stay in 3D</small>
    </div>
  )
}

export function Nav() {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const f = () => setSolid(window.scrollY > window.innerHeight * 0.6)
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  const links = [
    ['top', 'Experience'],
    ['suites', 'Suites'],
    ['gallery', 'Gallery'],
    ['amenities', 'Amenities'],
    ['contact', 'Contact'],
  ]
  const go = (id) => {
    setOpen(false)
    scrollToId(id)
  }
  return (
    <header className={'nav' + (solid ? ' solid' : '') + (open ? ' open' : '')}>
      <button className="brand" onClick={() => go('top')} aria-label={HOTEL.name + ' home'}>
        <span className="mono-sm">S</span>
        <span>
          <b>SOLENNE</b>
          <i>Hotel &amp; Residences</i>
        </span>
      </button>
      <nav className="links">
        {links.map(([id, l]) => (
          <button key={id} onClick={() => go(id)}>
            {l}
          </button>
        ))}
      </nav>
      <button className="btn btn-gold sm nav-cta" onClick={() => go('booking')}>
        Book a stay
      </button>
      <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
        <span />
        <span />
      </button>
    </header>
  )
}

export function About() {
  const stats = [
    ['128', 'Suites & residences'],
    ['3', 'Restaurants & bars'],
    ['1,200 m²', 'Spa & thermal suite'],
    ['24/7', 'Personal butler'],
  ]
  return (
    <section id="about" className="section light about">
      <div className="wrap grid-2">
        <div className="reveal">
          <p className="eyebrow dark">The Hotel</p>
          <h2>
            A sanctuary of stone, walnut <em>&amp; sea light.</em>
          </h2>
        </div>
        <div className="reveal d1">
          <p className="lead dark">
            Rising above the bay, {HOTEL.name} pairs a sculpted travertine tower with interiors of fluted walnut, honed
            Calacatta and hand-loomed linen. Every suite opens to the water, every evening ends by the fire.
          </p>
          <p className="muted">
            Plan your stay the way you will live it: explore each space in 3D, open the wardrobes, light the fire, then send
            your request directly to our reservations team.
          </p>
        </div>
      </div>
      <div className="wrap stats">
        {stats.map(([n, l], i) => (
          <div key={l} className={'stat reveal d' + i}>
            <b>{n}</b>
            <span>{l}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

function Shot({ k, alt }) {
  const url = useStore((s) => s.shots[k])
  return url ? <img src={url} alt={alt} loading="lazy" /> : <div className="shimmer" aria-label="Rendering preview" />
}

export function Suites() {
  const { goTo, setExplore, setBookRoom } = useStore.getState()
  const view3d = (id) => {
    goTo('bedroom', 'overview', VARIANT[id])
    setExplore(true)
    scrollToId('top')
  }
  return (
    <section id="suites" className="section light suites">
      <div className="wrap">
        <div className="head reveal">
          <p className="eyebrow dark">Rooms &amp; Suites</p>
          <h2>
            Four ways to <em>stay.</em>
          </h2>
          <p className="muted">Each preview below is rendered live from our 3D model — open any room to walk through it.</p>
        </div>
        <div className="cards">
          {ROOMS.map((r, i) => (
            <article key={r.id} className={'card reveal d' + (i % 4)}>
              <div className="media">
                <Shot k={r.shot} alt={r.name} />
                <span className="tag">{r.view}</span>
                <button className="media-btn" onClick={() => view3d(r.id)}>
                  <I.IconCube size={16} /> View in 3D
                </button>
              </div>
              <div className="body">
                <h3>{r.name}</h3>
                <p className="muted">{r.tagline}</p>
                <ul className="meta">
                  <li>{r.size} m²</li>
                  <li>
                    <I.IconUsers size={14} /> {r.guests}
                  </li>
                  <li>{r.bed}</li>
                </ul>
                <ul className="feat">
                  {r.features.map((f) => (
                    <li key={f}>
                      <I.IconCheck size={14} /> {f}
                    </li>
                  ))}
                </ul>
                <div className="foot">
                  <p>
                    <small>from</small>
                    <b>{formatMoney(r.price)}</b>
                    <small>/ night</small>
                  </p>
                  <button
                    className="btn btn-dark sm"
                    onClick={() => {
                      setBookRoom(r.id)
                      scrollToId('booking')
                    }}
                  >
                    Check dates
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Gallery() {
  const [filter, setFilter] = useState('All')
  const [open, setOpen] = useState(-1)
  const shots = useStore((s) => s.shots)
  const { goTo, setExplore } = useStore.getState()
  const cats = ['All', 'Exterior', 'Suites', 'Living', 'Kitchen']
  const list = GALLERY.filter((g) => filter === 'All' || g.cat === filter)
  const cur = open >= 0 ? list[open] : null

  const close = useCallback(() => setOpen(-1), [])
  const step = useCallback((d) => setOpen((o) => (o + d + list.length) % list.length), [list.length])
  useEffect(() => {
    lockScroll(open >= 0)
    if (open < 0) return
    const k = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, close, step])

  return (
    <section id="gallery" className="section dark gallery">
      <div className="wrap">
        <div className="head row-between reveal">
          <div>
            <p className="eyebrow">Gallery</p>
            <h2>
              Moments at <em>Solenne.</em>
            </h2>
          </div>
          <div className="chips" role="tablist">
            {cats.map((c) => (
              <button key={c} className={filter === c ? 'on' : ''} onClick={() => setFilter(c)} role="tab" aria-selected={filter === c}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="masonry">
          {list.map((g, i) => (
            <button key={g.key} className={'tile t' + (i % 5)} onClick={() => shots[g.key] && setOpen(i)}>
              <Shot k={g.key} alt={g.title} />
              <span className="cap">
                <i>{g.cat}</i>
                {g.title}
              </span>
            </button>
          ))}
        </div>
      </div>
      {cur && (
        <div className="lightbox" onClick={close} role="dialog" aria-modal="true" aria-label={cur.title}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={shots[cur.key]} alt={cur.title} />
            <figcaption>
              <span>
                <i>{cur.cat}</i> {cur.title}
              </span>
              <span className="row">
                <button
                  className="btn btn-gold sm"
                  onClick={() => {
                    close()
                    goTo(cur.scene, cur.view || 'overview', cur.variant)
                    useStore.getState().setTod(cur.tod)
                    setExplore(true)
                    scrollToId('top')
                  }}
                >
                  <I.IconCube size={16} /> Explore in 3D
                </button>
              </span>
            </figcaption>
            <button className="icon-btn lb-prev" onClick={() => step(-1)} aria-label="Previous">
              <I.IconArrowL />
            </button>
            <button className="icon-btn lb-next" onClick={() => step(1)} aria-label="Next">
              <I.IconArrowR />
            </button>
            <button className="icon-btn lb-close" onClick={close} aria-label="Close">
              <I.IconClose />
            </button>
          </figure>
        </div>
      )}
    </section>
  )
}

export function Amenities() {
  const list = [
    [I.IconPool, 'Infinity & garden pools', 'A heated rooftop infinity edge and a palm-lined garden pool with cabanas.'],
    [I.IconSpa, 'Thermal spa', 'Hammam, salt room and six treatment suites using coastal botanicals.'],
    [I.IconDine, 'Three restaurants', 'Coastal tasting menus, an all-day brasserie and the Sky Lounge bar.'],
    [I.IconBell, 'Butler service', 'Every suite is looked after by a dedicated butler, day and night.'],
    [I.IconGym, 'Fitness & yoga', 'Technogym studio, sunrise yoga deck and personal training.'],
    [I.IconCar, 'Chauffeured arrival', 'Airport transfers and city excursions in our private fleet.'],
  ]
  return (
    <section id="amenities" className="section light amenities">
      <div className="wrap">
        <div className="head reveal">
          <p className="eyebrow dark">Amenities</p>
          <h2>
            Everything, <em>considered.</em>
          </h2>
        </div>
        <div className="am-grid">
          {list.map(([Ic, t, d], i) => (
            <div key={t} className={'am reveal d' + (i % 3)}>
              <span className="am-ic">
                <Ic size={26} />
              </span>
              <h4>{t}</h4>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const send = (e) => {
    e.preventDefault()
    const text = `Hello ${HOTEL.name}! ${name ? `I'm ${name}. ` : ''}${msg || 'I would like to know more about a stay.'}`
    window.open(waLink(text), '_blank', 'noopener')
  }
  return (
    <section id="contact" className="section dark contact">
      <div className="wrap grid-2">
        <div className="reveal">
          <p className="eyebrow">Contact</p>
          <h2>
            Speak with our <em>concierge.</em>
          </h2>
          <ul className="contact-list">
            <li>
              <I.IconPin /> {HOTEL.address}
            </li>
            <li>
              <I.IconPhone /> <a href={`tel:${HOTEL.phoneDisplay.replace(/\s/g, '')}`}>{HOTEL.phoneDisplay}</a>
            </li>
            <li>
              <I.IconMail /> <a href={`mailto:${HOTEL.email}`}>{HOTEL.email}</a>
            </li>
            <li>
              <I.IconInfo /> Check-in {HOTEL.checkInTime} · Check-out {HOTEL.checkOutTime}
            </li>
          </ul>
        </div>
        <form className="wa-form reveal d1" onSubmit={send}>
          <h4>
            <I.IconWhatsApp size={22} /> WhatsApp inquiry
          </h4>
          <label>
            <span>Your name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" autoComplete="name" />
          </label>
          <label>
            <span>Message</span>
            <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={4} placeholder="Dates, celebrations, transfers, dining…" />
          </label>
          <button className="btn btn-wa" type="submit">
            <I.IconWhatsApp size={18} /> Send on WhatsApp
          </button>
          <small className="muted">Opens WhatsApp with your message ready to send. We usually reply within minutes.</small>
        </form>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap row-between">
        <div className="brand static">
          <span className="mono-sm">S</span>
          <span>
            <b>SOLENNE</b>
            <i>Hotel &amp; Residences</i>
          </span>
        </div>
        <p className="muted">© {new Date().getFullYear()} {HOTEL.name}. Interiors rendered in real-time 3D.</p>
      </div>
    </footer>
  )
}

export function WhatsAppFab() {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const quick = ['Room availability', 'Best rates for my dates', 'Airport transfer', 'Celebrations & events']
  const send = (t) => window.open(waLink(`Hello ${HOTEL.name}! ${t}`), '_blank', 'noopener')
  return (
    <div className={'wa-fab' + (open ? ' open' : '')}>
      {open && (
        <div className="wa-panel" role="dialog" aria-label="WhatsApp concierge">
          <header>
            <span className="wa-av">
              <I.IconWhatsApp size={22} />
            </span>
            <div>
              <b>Solenne Concierge</b>
              <small>Typically replies in minutes</small>
            </div>
            <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close">
              <I.IconClose size={16} />
            </button>
          </header>
          <p className="bubble">Good day! How may we help you plan your stay?</p>
          <div className="quick">
            {quick.map((q) => (
              <button key={q} onClick={() => send(`I'd like to ask about: ${q}.`)}>
                {q}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (text.trim()) send(text.trim())
            }}
          >
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" aria-label="Message" />
            <button className="icon-btn send" type="submit" aria-label="Send">
              <I.IconArrowR size={18} />
            </button>
          </form>
        </div>
      )}
      <button className="wa-btn" onClick={() => setOpen(!open)} aria-label="Chat on WhatsApp">
        {open ? <I.IconClose size={24} /> : <I.IconWhatsApp size={28} />}
      </button>
    </div>
  )
}
