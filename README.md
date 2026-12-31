# Hotel Solenne — Interactive 3D Luxury Hotel Website

A fully interactive 3D hotel website built with **React, Three.js and React Three Fiber**.

- **Exterior**: an 11-storey tower with 360° orbit, zoom and auto-rotate, Day, Golden-hour and Night lighting, and hotspots that open each space
- **Grand Suite**: king bed with layered pillows, a walnut wardrobe with doors that open, nightstands, lamps you can switch on, and a lounge chair
- **Living Lounge**: velvet sofa, armchairs, marble coffee table, and a media wall with a working fireplace
- **Gourmet Kitchen**: modular cabinets, a fridge that opens, an oven and induction cooktop that turn on, a waterfall island, and an espresso machine
- **Inspect 360°**: click any piece of furniture to isolate it and rotate it
- **Gallery & room cards**: every image is rendered live from the 3D scenes
- **Booking**: availability for each night, a calendar, price estimates with taxes, and a request sent via WhatsApp or email
- WhatsApp chat button, smooth scrolling (Lenis), reveal animations, a responsive layout, and adaptive performance

All models, textures and lighting are procedural, so the site needs no external 3D assets.

## Run locally
```bash
npm install
npm run dev
```

## Configure
Edit `src/config.js` for the hotel name, **WhatsApp number**, email, phone, currency, room types and prices.

> Availability is simulated client-side (`src/booking.js`). Connect `roomsLeft()` to your PMS or booking API for production.
