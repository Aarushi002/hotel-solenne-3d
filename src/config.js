// ─────────────────────────────────────────────────────────────
//  Hotel configuration — edit these values for your property.
// ─────────────────────────────────────────────────────────────
export const HOTEL = {
  name: 'Hotel Solenne',
  shortName: 'Solenne',
  tagline: 'Where the coast meets quiet luxury',
  address: '1 Promenade du Soleil, Coastal Bay',
  email: 'reservations@hotelsolenne.example',
  phoneDisplay: '+91 00000 00000',
  // WhatsApp number in international format, digits only (no +, spaces or dashes).
  // ⚠ Replace with your real WhatsApp Business number before going live.
  whatsapp: '910000000000',
  currency: 'INR',
  locale: 'en-IN',
  taxRate: 0.18, // taxes & fees applied to the room subtotal
  weekendUplift: 0.15, // Fri & Sat nights cost 15% more
  checkInTime: '3:00 PM',
  checkOutTime: '12:00 PM',
}

export const ROOMS = [
  {
    id: 'deluxe',
    name: 'Deluxe King',
    tagline: 'Garden-facing calm in soft sage and oak',
    size: 42,
    guests: 2,
    bed: 'King bed',
    view: 'Garden view',
    price: 18500,
    inventory: 24,
    features: ['Rain shower', 'Walk-in wardrobe', 'Nespresso bar', 'Smart lighting'],
    shot: 'room-deluxe',
  },
  {
    id: 'premier',
    name: 'Premier Sea View',
    tagline: 'Panoramic glass framing the bay',
    size: 48,
    guests: 3,
    bed: 'King or twin',
    view: 'Sea view',
    price: 24900,
    inventory: 16,
    features: ['Private balcony', 'Soaking tub', 'Pillow menu', 'Evening turndown'],
    shot: 'room-premier',
  },
  {
    id: 'suite',
    name: 'Grand Suite',
    tagline: 'Separate lounge, terracotta & walnut',
    size: 86,
    guests: 4,
    bed: 'King bed + lounge',
    view: 'Sea & city view',
    price: 39500,
    inventory: 8,
    features: ['Living room', 'Gourmet pantry', 'Butler service', 'Fluted walnut wall'],
    shot: 'room-suite',
  },
  {
    id: 'penthouse',
    name: 'Penthouse Residence',
    tagline: 'Two levels above the skyline',
    size: 210,
    guests: 6,
    bed: '2 king bedrooms',
    view: '360° panorama',
    price: 92000,
    inventory: 2,
    features: ['Private chef kitchen', 'Fireplace lounge', 'Roof terrace', 'Chauffeur'],
    shot: 'room-penthouse',
  },
]

export const formatMoney = (n) =>
  new Intl.NumberFormat(HOTEL.locale, { style: 'currency', currency: HOTEL.currency, maximumFractionDigits: 0 }).format(n)

export const waLink = (text) => `https://wa.me/${HOTEL.whatsapp}?text=${encodeURIComponent(text)}`
