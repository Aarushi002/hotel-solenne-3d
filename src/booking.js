// Availability & booking-request engine (client-side demo).
// Occupancy is simulated deterministically per room & date, and guests' own requests are held in
// localStorage so they reduce availability. Swap `roomsLeft` for an API call when a PMS is connected.
import { HOTEL, ROOMS } from './config'

const KEY = 'solenne-requests-v1'

export const toISO = (d) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}
export const fromISO = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const addDays = (d, n) => {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}
export const nightsBetween = (a, b) => Math.round((fromISO(b) - fromISO(a)) / 86400000)

function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 10000) / 10000
}

export function loadRequests() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}
export function saveRequest(req) {
  const all = loadRequests()
  all.push(req)
  localStorage.setItem(KEY, JSON.stringify(all))
}

const isWeekendNight = (d) => d.getDay() === 5 || d.getDay() === 6

/** Rooms of a type still free on a given night. */
export function roomsLeft(roomId, iso, requests = loadRequests()) {
  const room = ROOMS.find((r) => r.id === roomId)
  if (!room) return 0
  const d = fromISO(iso)
  const month = d.getMonth()
  const season = [11, 0, 1, 3, 4].includes(month) ? 0.18 : 0 // peak months
  const weekend = isWeekendNight(d) ? 0.16 : 0
  const base = 0.5 + season + weekend + (hash(roomId + iso) - 0.5) * 0.7
  const occ = Math.min(1, Math.max(0, base))
  let booked = Math.round(occ * room.inventory)
  // a few dates are fully committed (events, weddings)
  if (hash('evt' + roomId + iso) > 0.93) booked = room.inventory
  const held = requests.filter((r) => r.room === roomId && r.checkIn <= iso && iso < r.checkOut).length
  return Math.max(0, room.inventory - booked - held)
}

export function nightlyRate(room, iso) {
  return Math.round(room.price * (isWeekendNight(fromISO(iso)) ? 1 + HOTEL.weekendUplift : 1))
}

/** Check a stay for one room type. */
export function checkStay(roomId, checkIn, checkOut, rooms = 1) {
  const room = ROOMS.find((r) => r.id === roomId)
  const n = nightsBetween(checkIn, checkOut)
  const requests = loadRequests()
  const nights = []
  for (let i = 0; i < n; i++) {
    const iso = toISO(addDays(fromISO(checkIn), i))
    nights.push({ iso, left: roomsLeft(roomId, iso, requests), rate: nightlyRate(room, iso) })
  }
  const minLeft = nights.length ? Math.min(...nights.map((x) => x.left)) : 0
  const subtotal = nights.reduce((s, x) => s + x.rate, 0) * rooms
  const taxes = Math.round(subtotal * HOTEL.taxRate)
  return {
    room,
    nights: n,
    perNight: nights,
    available: n > 0 && minLeft >= rooms,
    minLeft,
    soldOut: nights.filter((x) => x.left < rooms).map((x) => x.iso),
    subtotal,
    taxes,
    total: subtotal + taxes,
  }
}

export const makeRef = () => 'SOL-' + Math.random().toString(36).slice(2, 6).toUpperCase() + Date.now().toString(36).slice(-3).toUpperCase()
