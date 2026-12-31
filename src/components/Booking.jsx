import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../store'
import { HOTEL, ROOMS, formatMoney, waLink } from '../config'
import { checkStay, roomsLeft, toISO, fromISO, addDays, nightsBetween, saveRequest, makeRef, loadRequests } from '../booking'
import * as I from './icons'

const fmt = (iso, opts = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  fromISO(iso).toLocaleDateString(HOTEL.locale, opts)

function Calendar({ room, checkIn, checkOut, onPick }) {
  const today = toISO(new Date())
  const [month, setMonth] = useState(() => {
    const d = checkIn ? fromISO(checkIn) : new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const requests = useMemo(() => loadRequests(), [checkIn, checkOut, room]) // eslint-disable-line
  const days = useMemo(() => {
    const first = new Date(month)
    const start = (first.getDay() + 6) % 7 // Monday-first
    const n = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    const cells = Array.from({ length: start }, () => null)
    for (let i = 1; i <= n; i++) {
      const iso = toISO(new Date(month.getFullYear(), month.getMonth(), i))
      cells.push({ iso, d: i, left: roomsLeft(room, iso, requests) })
    }
    return cells
  }, [month, room, requests])
  const canPrev = month > new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  return (
    <div className="cal">
      <div className="cal-head">
        <button className="icon-btn" disabled={!canPrev} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label="Previous month">
          <I.IconArrowL size={18} />
        </button>
        <b>{month.toLocaleDateString(HOTEL.locale, { month: 'long', year: 'numeric' })}</b>
        <button className="icon-btn" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label="Next month">
          <I.IconArrowR size={18} />
        </button>
      </div>
      <div className="cal-grid">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <span key={i} className="dow">
            {d}
          </span>
        ))}
        {days.map((c, i) => {
          if (!c) return <span key={'e' + i} />
          const past = c.iso < today
          const sold = c.left === 0
          const inRange = checkIn && checkOut && c.iso > checkIn && c.iso < checkOut
          const edge = c.iso === checkIn || c.iso === checkOut
          const cls = ['day', past && 'past', sold && 'sold', c.left > 0 && c.left <= 2 && 'low', inRange && 'range', edge && 'edge']
            .filter(Boolean)
            .join(' ')
          return (
            <button key={c.iso} className={cls} disabled={past} onClick={() => onPick(c.iso)} title={past ? '' : sold ? 'Sold out' : `${c.left} left`}>
              {c.d}
            </button>
          )
        })}
      </div>
      <div className="legend">
        <span>
          <i className="lg-av" /> Available
        </span>
        <span>
          <i className="lg-low" /> Last rooms
        </span>
        <span>
          <i className="lg-sold" /> Sold out
        </span>
      </div>
    </div>
  )
}

export default function Booking() {
  const bookRoom = useStore((s) => s.bookRoom)
  const [room, setRoom] = useState('suite')
  const [checkIn, setCheckIn] = useState(() => toISO(addDays(new Date(), 14)))
  const [checkOut, setCheckOut] = useState(() => toISO(addDays(new Date(), 17)))
  const [adults, setAdults] = useState(2)
  const [children, setChildren] = useState(0)
  const [rooms, setRooms] = useState(1)
  const [form, setForm] = useState({ name: '', email: '', phone: '', notes: '' })
  const [result, setResult] = useState(null)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(null)

  useEffect(() => {
    if (bookRoom) {
      setRoom(bookRoom)
      setResult(null)
    }
  }, [bookRoom])

  const today = toISO(new Date())
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0
  const roomCfg = ROOMS.find((r) => r.id === room)
  const guestCap = roomCfg.guests * rooms

  const pick = (iso) => {
    setResult(null)
    if (!checkIn || (checkIn && checkOut) || iso <= checkIn) {
      setCheckIn(iso)
      setCheckOut('')
    } else setCheckOut(iso)
  }

  const validateDates = () => {
    const e = {}
    if (!checkIn) e.checkIn = 'Choose a check-in date'
    else if (checkIn < today) e.checkIn = 'Check-in cannot be in the past'
    if (!checkOut) e.checkOut = 'Choose a check-out date'
    else if (checkOut <= checkIn) e.checkOut = 'Check-out must be after check-in'
    else if (nights > 30) e.checkOut = 'For stays over 30 nights, please contact us'
    if (adults + children > guestCap) e.guests = `${roomCfg.name} sleeps up to ${roomCfg.guests} per room`
    return e
  }

  const check = () => {
    const e = validateDates()
    setErrors(e)
    setSent(null)
    if (Object.keys(e).length) return setResult(null)
    const main = checkStay(room, checkIn, checkOut, rooms)
    const alts = ROOMS.filter((r) => r.id !== room && r.guests * rooms >= adults + children)
      .map((r) => checkStay(r.id, checkIn, checkOut, rooms))
      .filter((x) => x.available)
    setResult({ main, alts })
  }

  const message = (ref, res) =>
    [
      `*Booking request — ${HOTEL.name}*`,
      `Ref: ${ref}`,
      `Room: ${res.room.name} × ${rooms}`,
      `Dates: ${fmt(checkIn, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} → ${fmt(checkOut, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} (${res.nights} night${res.nights > 1 ? 's' : ''})`,
      `Guests: ${adults} adult${adults > 1 ? 's' : ''}${children ? `, ${children} child${children > 1 ? 'ren' : ''}` : ''}`,
      `Estimated total: ${formatMoney(res.total)} (incl. taxes)`,
      `Name: ${form.name}`,
      form.phone && `Phone: ${form.phone}`,
      form.email && `Email: ${form.email}`,
      form.notes && `Requests: ${form.notes}`,
    ]
      .filter(Boolean)
      .join('\n')

  const submit = (via) => {
    const e = validateDates()
    if (!form.name.trim()) e.name = 'Please enter your name'
    if (!form.phone.trim() && !form.email.trim()) e.contact = 'Add a phone number or email so we can confirm'
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email'
    if (form.phone && !/^[+\d][\d\s-]{6,}$/.test(form.phone)) e.phone = 'Enter a valid phone number'
    setErrors(e)
    if (Object.keys(e).length) return
    const res = result?.main?.room.id === room ? result.main : checkStay(room, checkIn, checkOut, rooms)
    if (!res.available) {
      setResult({ main: res, alts: [] })
      return
    }
    const ref = makeRef()
    const text = message(ref, res)
    for (let i = 0; i < rooms; i++) saveRequest({ ref, room, checkIn, checkOut, at: Date.now() })
    if (via === 'wa') window.open(waLink(text), '_blank', 'noopener')
    else window.location.href = `mailto:${HOTEL.email}?subject=${encodeURIComponent('Booking request ' + ref)}&body=${encodeURIComponent(text.replace(/\*/g, ''))}`
    setSent({ ref, res, via })
    setResult(null)
  }

  const upd = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const est = nights > 0 && !errors.checkOut ? checkStay(room, checkIn, checkOut, rooms) : null

  return (
    <section id="booking" className="section dark booking">
      <div className="wrap">
        <div className="head reveal">
          <p className="eyebrow">Reservations</p>
          <h2>
            Check availability <em>&amp; request your stay.</em>
          </h2>
          <p className="muted">Live availability by night. Your request goes straight to our reservations team — no payment taken now.</p>
        </div>

        <div className="book-grid reveal d1">
          <div className="panel">
            <div className="room-pick" role="radiogroup" aria-label="Room type">
              {ROOMS.map((r) => (
                <button
                  key={r.id}
                  role="radio"
                  aria-checked={room === r.id}
                  className={room === r.id ? 'on' : ''}
                  onClick={() => {
                    setRoom(r.id)
                    setResult(null)
                  }}
                >
                  <b>{r.name}</b>
                  <small>from {formatMoney(r.price)}</small>
                </button>
              ))}
            </div>

            <div className="fields">
              <label>
                <span>Check-in</span>
                <input type="date" min={today} value={checkIn} onChange={(e) => (setCheckIn(e.target.value), setResult(null))} />
                {errors.checkIn && <em className="err">{errors.checkIn}</em>}
              </label>
              <label>
                <span>Check-out</span>
                <input type="date" min={checkIn || today} value={checkOut} onChange={(e) => (setCheckOut(e.target.value), setResult(null))} />
                {errors.checkOut && <em className="err">{errors.checkOut}</em>}
              </label>
              <label>
                <span>Adults</span>
                <select value={adults} onChange={(e) => setAdults(+e.target.value)}>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Children</span>
                <select value={children} onChange={(e) => setChildren(+e.target.value)}>
                  {[0, 1, 2, 3, 4].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Rooms</span>
                <select value={rooms} onChange={(e) => (setRooms(+e.target.value), setResult(null))}>
                  {[1, 2, 3].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <div className="est">
                <span>Estimate</span>
                <b>{est ? formatMoney(est.total) : '—'}</b>
                <small>{est ? `${nights} night${nights > 1 ? 's' : ''} · incl. ${Math.round(HOTEL.taxRate * 100)}% taxes` : 'Select dates'}</small>
              </div>
            </div>
            {errors.guests && <p className="err block">{errors.guests}</p>}

            <button className="btn btn-gold wide" onClick={check}>
              <I.IconCalendar size={18} /> Check availability
            </button>

            {result && (
              <div className={'result ' + (result.main.available ? 'ok' : 'no')} aria-live="polite">
                {result.main.available ? (
                  <>
                    <h4>
                      <I.IconCheck size={18} /> {result.main.room.name} is available
                    </h4>
                    <p>
                      {fmt(checkIn)} → {fmt(checkOut)} · {result.main.nights} night{result.main.nights > 1 ? 's' : ''} ·{' '}
                      {result.main.minLeft <= 2 ? <b className="gold">Only {result.main.minLeft} left</b> : `${result.main.minLeft} rooms left`}
                    </p>
                    <div className="lines">
                      <span>Room subtotal</span>
                      <span>{formatMoney(result.main.subtotal)}</span>
                      <span>Taxes &amp; fees</span>
                      <span>{formatMoney(result.main.taxes)}</span>
                      <b>Total</b>
                      <b>{formatMoney(result.main.total)}</b>
                    </div>
                  </>
                ) : (
                  <>
                    <h4>
                      <I.IconInfo size={18} /> {result.main.room.name} is unavailable on{' '}
                      {result.main.soldOut.slice(0, 3).map((d) => fmt(d, { day: 'numeric', month: 'short' })).join(', ')}
                      {result.main.soldOut.length > 3 ? '…' : ''}
                    </h4>
                    {result.alts.length ? <p>These rooms are free for your dates:</p> : <p>Try nearby dates — or message us and we’ll find a way.</p>}
                    <div className="alts">
                      {result.alts.map((a) => (
                        <button key={a.room.id} onClick={() => (setRoom(a.room.id), setResult({ main: a, alts: [] }))}>
                          <b>{a.room.name}</b>
                          <span>{formatMoney(a.total)} total</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {sent && (
              <div className="result ok sent" aria-live="polite">
                <h4>
                  <I.IconCheck size={18} /> Request {sent.ref} prepared
                </h4>
                <p>
                  {sent.via === 'wa' ? 'WhatsApp opened with your request — press send to deliver it.' : 'Your email app opened with the request — press send to deliver it.'}{' '}
                  We hold {sent.res.room.name} for {fmt(checkIn)} → {fmt(checkOut)} while we confirm.
                </p>
              </div>
            )}
          </div>

          <div className="panel side">
            <Calendar room={room} checkIn={checkIn} checkOut={checkOut} onPick={pick} />
            <div className="guest">
              <h4>Your details</h4>
              <label>
                <span>Full name</span>
                <input value={form.name} onChange={upd('name')} autoComplete="name" placeholder="As on your ID" />
                {errors.name && <em className="err">{errors.name}</em>}
              </label>
              <div className="two">
                <label>
                  <span>Phone / WhatsApp</span>
                  <input value={form.phone} onChange={upd('phone')} autoComplete="tel" inputMode="tel" placeholder="+91…" />
                  {errors.phone && <em className="err">{errors.phone}</em>}
                </label>
                <label>
                  <span>Email</span>
                  <input value={form.email} onChange={upd('email')} autoComplete="email" inputMode="email" placeholder="you@email.com" />
                  {errors.email && <em className="err">{errors.email}</em>}
                </label>
              </div>
              {errors.contact && <em className="err block">{errors.contact}</em>}
              <label>
                <span>Special requests</span>
                <textarea rows={3} value={form.notes} onChange={upd('notes')} placeholder="Arrival time, celebrations, dietary needs…" />
              </label>
              <div className="row">
                <button className="btn btn-wa" onClick={() => submit('wa')}>
                  <I.IconWhatsApp size={18} /> Send via WhatsApp
                </button>
                <button className="btn btn-ghost" onClick={() => submit('email')}>
                  <I.IconMail size={18} /> Send via email
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
