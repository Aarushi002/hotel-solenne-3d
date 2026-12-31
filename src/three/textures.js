// Procedural canvas textures — realistic surfaces without downloading assets.
import * as THREE from 'three'

const cache = new Map()

function mulberry32(a) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// value noise + fbm
const PERM = (() => {
  const r = mulberry32(1337)
  const p = Array.from({ length: 256 }, (_, i) => i)
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[p[i], p[j]] = [p[j], p[i]]
  }
  return new Uint8Array([...p, ...p])
})()
const fade = (t) => t * t * (3 - 2 * t)
function vnoise(x, y) {
  const xi = Math.floor(x) & 255
  const yi = Math.floor(y) & 255
  const xf = x - Math.floor(x)
  const yf = y - Math.floor(y)
  const a = PERM[PERM[xi] + yi] / 255
  const b = PERM[PERM[xi + 1] + yi] / 255
  const c = PERM[PERM[xi] + yi + 1] / 255
  const d = PERM[PERM[xi + 1] + yi + 1] / 255
  const u = fade(xf)
  const v = fade(yf)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
function fbm(x, y, oct = 4) {
  let s = 0
  let amp = 0.5
  let f = 1
  for (let i = 0; i < oct; i++) {
    s += amp * vnoise(x * f, y * f)
    f *= 2
    amp *= 0.5
  }
  return s
}

function make(key, w, h, draw, srgb = true) {
  if (cache.has(key)) return cache.get(key)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  draw(g, w, h)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  cache.set(key, t)
  return t
}

function pixels(g, w, h, fn) {
  const img = g.createImageData(w, h)
  const d = img.data
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [r, gg, b] = fn(x, y)
      const i = (y * w + x) * 4
      d[i] = r
      d[i + 1] = gg
      d[i + 2] = b
      d[i + 3] = 255
    }
  g.putImageData(img, 0, 0)
}

const hex = (c) => {
  const n = parseInt(c.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

/** Clone a texture with its own repeat (shares the GPU image). */
export function rep(tex, x, y = x, rot = 0) {
  const t = tex.clone()
  t.repeat.set(x, y)
  t.rotation = rot
  t.needsUpdate = true
  return t
}

export const tex = {
  marble: (base = '#f3f0ea', vein = '#9a9184', key = 'marble') =>
    make(key + base + vein, 512, 512, (g, w, h) => {
      const B = hex(base)
      const V = hex(vein)
      pixels(g, w, h, (x, y) => {
        const n = fbm(x / 90, y / 90, 5)
        const v = Math.abs(Math.sin((x + y * 0.6) / 70 + n * 7))
        const vein1 = Math.pow(1 - v, 18)
        const v2 = Math.abs(Math.sin((x * 0.4 - y) / 38 + fbm(x / 40 + 9, y / 40, 4) * 5))
        const vein2 = Math.pow(1 - v2, 40) * 0.5
        const cloud = fbm(x / 160 + 3, y / 160, 3) * 0.12
        let c = mix(B, V, Math.min(1, vein1 * 0.85 + vein2 + cloud))
        return c
      })
    }),

  wood: (light = '#8a5a3b', dark = '#4a2d1c', key = 'wood') =>
    make(key + light + dark, 512, 512, (g, w, h) => {
      const L = hex(light)
      const D = hex(dark)
      pixels(g, w, h, (x, y) => {
        const n = fbm(x / 200, y / 14, 4)
        const ring = 0.5 + 0.5 * Math.sin(y / 5 + n * 14)
        const fine = fbm(x / 3, y / 1.2, 2) * 0.25
        const t = Math.min(1, Math.max(0, ring * 0.6 + fine + fbm(x / 60, y / 60, 2) * 0.3 - 0.1))
        return mix(L, D, t)
      })
    }),

  planks: (light = '#b8956b', dark = '#8a6a48', key = 'planks') =>
    make(key + light + dark, 1024, 1024, (g, w, h) => {
      const L = hex(light)
      const D = hex(dark)
      const rows = 8
      const ph = h / rows
      const rnd = mulberry32(7)
      const offs = Array.from({ length: rows }, () => rnd() * w)
      const tone = Array.from({ length: rows * 4 }, () => rnd() * 0.25 - 0.12)
      pixels(g, w, h, (x, y) => {
        const row = Math.floor(y / ph)
        const ly = y - row * ph
        const xx = (x + offs[row]) % w
        const seg = Math.floor(xx / (w / 2))
        const lx = xx % (w / 2)
        if (ly < 1.5 || lx < 1.5) return mix(D, [40, 28, 18], 0.6)
        const n = fbm(xx / 260, (y + row * 50) / 10, 4)
        const ring = 0.5 + 0.5 * Math.sin((y + row * 40) / 4 + n * 12)
        const fine = fbm(xx / 2.5, y / 1, 2) * 0.18
        let t = ring * 0.45 + fine + 0.2 + tone[row * 4 + seg]
        t = Math.min(1, Math.max(0, t))
        return mix(L, D, t)
      })
    }),

  fabric: () =>
    make('fabric', 256, 256, (g, w, h) => {
      pixels(g, w, h, (x, y) => {
        const weave = ((x >> 1) + (y >> 1)) % 2 ? 0.96 : 1
        const n = 0.88 + fbm(x / 4, y / 4, 2) * 0.12 + fbm(x / 40, y / 40, 2) * 0.05
        const v = Math.min(255, 255 * n * weave)
        return [v, v, v]
      })
    }),

  plaster: () =>
    make('plaster', 256, 256, (g, w, h) => {
      pixels(g, w, h, (x, y) => {
        const v = 235 + fbm(x / 30, y / 30, 4) * 20 + fbm(x / 3, y / 3, 1) * 6
        return [v, v, v]
      })
    }),

  travertine: () =>
    make('travertine', 512, 512, (g, w, h) => {
      const A = hex('#e6dccb')
      const Bc = hex('#c9b9a0')
      pixels(g, w, h, (x, y) => {
        if (y % 128 < 2 || x % 256 < 2) return [176, 164, 146]
        const s = fbm(x / 120, y / 6, 4)
        const pits = fbm(x / 3, y / 3, 1) > 0.8 ? 0.35 : 0
        return mix(A, Bc, Math.min(1, s * 0.9 + pits))
      })
    }),

  paving: () =>
    make('paving', 256, 256, (g, w, h) => {
      const rnd = mulberry32(3)
      const tone = Array.from({ length: 16 }, () => rnd() * 18 - 9)
      pixels(g, w, h, (x, y) => {
        if (x % 64 < 2 || y % 64 < 2) return [150, 146, 140]
        const t = tone[Math.floor(x / 64) + Math.floor(y / 64) * 4]
        const v = 214 + t + fbm(x / 8, y / 8, 2) * 14
        return [v, v - 3, v - 8]
      })
    }),

  grass: () =>
    make('grass', 256, 256, (g, w, h) => {
      const A = hex('#55703a')
      const Bc = hex('#86a05a')
      pixels(g, w, h, (x, y) => mix(A, Bc, fbm(x / 6, y / 6, 3) * 0.8 + fbm(x / 50, y / 50, 2) * 0.4))
    }),

  asphalt: () =>
    make('asphalt', 256, 256, (g, w, h) => {
      pixels(g, w, h, (x, y) => {
        const v = 52 + fbm(x / 2, y / 2, 2) * 30
        return [v, v, v + 2]
      })
    }),

  rug: (base = '#d9cfbf', border = '#a88b5d', key = 'rug') =>
    make(key + base + border, 512, 512, (g, w, h) => {
      const B = hex(base)
      pixels(g, w, h, (x, y) => {
        const n = 0.9 + fbm(x / 2, y / 2, 2) * 0.1 + fbm(x / 60, y / 60, 2) * 0.06
        return [B[0] * n, B[1] * n, B[2] * n]
      })
      g.strokeStyle = border
      g.globalAlpha = 0.9
      g.lineWidth = 10
      g.strokeRect(30, 30, w - 60, h - 60)
      g.lineWidth = 3
      g.strokeRect(52, 52, w - 104, h - 104)
      g.globalAlpha = 0.25
      g.lineWidth = 2
      for (let i = 0; i < 6; i++) {
        g.beginPath()
        g.arc(w / 2, h / 2, 40 + i * 26, 0, Math.PI * 2)
        g.stroke()
      }
    }),

  art: (palette = ['#e9dfcf', '#b5643f', '#c8a46a', '#2e3a3a'], key = 'art') =>
    make(key + palette.join(''), 512, 384, (g, w, h) => {
      g.fillStyle = palette[0]
      g.fillRect(0, 0, w, h)
      const rnd = mulberry32(palette.join('').length * 31)
      g.globalAlpha = 0.92
      g.fillStyle = palette[1]
      g.beginPath()
      g.arc(w * 0.36, h * 0.62, h * 0.34, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = palette[3]
      g.fillRect(w * 0.55, h * 0.12, w * 0.28, h * 0.76)
      g.fillStyle = palette[2]
      g.beginPath()
      g.arc(w * 0.69, h * 0.36, h * 0.16, 0, Math.PI * 2)
      g.fill()
      g.strokeStyle = palette[3]
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(w * 0.08, h * 0.24)
      g.bezierCurveTo(w * 0.3, h * 0.05, w * 0.5, h * 0.5, w * 0.92, h * 0.86)
      g.stroke()
      // paper grain
      g.globalAlpha = 0.06
      for (let i = 0; i < 3000; i++) {
        g.fillStyle = rnd() > 0.5 ? '#000' : '#fff'
        g.fillRect(rnd() * w, rnd() * h, 1, 1)
      }
    }),

  // view through the windows: sky, sea & a distant coastal skyline
  view: (tod = 'day') =>
    make('view' + tod, 1024, 512, (g, w, h) => {
      const sky = {
        day: ['#6fa3d6', '#cfe3f2'],
        golden: ['#5e6f9c', '#f5b781'],
        night: ['#050814', '#1a2444'],
      }[tod]
      const sea = { day: ['#7fb0c9', '#2f6f8f'], golden: ['#c99a7a', '#3f4d6b'], night: ['#121a30', '#070b16'] }[tod]
      const horizon = h * 0.62
      let gr = g.createLinearGradient(0, 0, 0, horizon)
      gr.addColorStop(0, sky[0])
      gr.addColorStop(1, sky[1])
      g.fillStyle = gr
      g.fillRect(0, 0, w, horizon)
      if (tod !== 'night') {
        const sx = tod === 'golden' ? w * 0.72 : w * 0.25
        const sy = tod === 'golden' ? horizon - 40 : h * 0.18
        const rg = g.createRadialGradient(sx, sy, 2, sx, sy, tod === 'golden' ? 220 : 120)
        rg.addColorStop(0, 'rgba(255,245,220,1)')
        rg.addColorStop(0.12, 'rgba(255,225,170,0.85)')
        rg.addColorStop(1, 'rgba(255,220,170,0)')
        g.fillStyle = rg
        g.fillRect(0, 0, w, horizon)
      } else {
        const rnd = mulberry32(99)
        g.fillStyle = '#ffffff'
        for (let i = 0; i < 160; i++) {
          g.globalAlpha = rnd() * 0.8
          g.fillRect(rnd() * w, rnd() * horizon * 0.8, 1.4, 1.4)
        }
        g.globalAlpha = 1
        g.fillStyle = '#f1ead8'
        g.beginPath()
        g.arc(w * 0.78, h * 0.16, 16, 0, Math.PI * 2)
        g.fill()
      }
      // soft clouds
      const rnd = mulberry32(5)
      g.globalAlpha = tod === 'night' ? 0.05 : 0.25
      g.fillStyle = '#ffffff'
      for (let i = 0; i < 14; i++) {
        const cx = rnd() * w
        const cy = rnd() * horizon * 0.5 + 20
        g.beginPath()
        g.ellipse(cx, cy, 90 + rnd() * 120, 10 + rnd() * 12, 0, 0, Math.PI * 2)
        g.fill()
      }
      g.globalAlpha = 1
      // distant coastline skyline on the left
      const bcol = { day: '#8a9cad', golden: '#6b5f6e', night: '#0d1326' }[tod]
      g.fillStyle = bcol
      let x = 0
      const bld = []
      while (x < w * 0.42) {
        const bw = 14 + rnd() * 30
        const bh = 20 + rnd() * 90 * (1 - x / (w * 0.5))
        bld.push([x, horizon - bh, bw, bh])
        g.fillRect(x, horizon - bh, bw, bh)
        x += bw + rnd() * 4
      }
      if (tod !== 'day') {
        g.fillStyle = tod === 'night' ? '#ffd690' : '#ffe2b0'
        for (const [bx, by, bw, bh] of bld)
          for (let yy = by + 4; yy < horizon - 3; yy += 6)
            for (let xx = bx + 3; xx < bx + bw - 2; xx += 5) {
              if (rnd() > (tod === 'night' ? 0.55 : 0.85)) {
                g.globalAlpha = 0.5 + rnd() * 0.5
                g.fillRect(xx, yy, 2, 2.5)
              }
            }
        g.globalAlpha = 1
      }
      // sea
      gr = g.createLinearGradient(0, horizon, 0, h)
      gr.addColorStop(0, sea[0])
      gr.addColorStop(1, sea[1])
      g.fillStyle = gr
      g.fillRect(0, horizon, w, h - horizon)
      g.globalAlpha = 0.18
      g.fillStyle = '#ffffff'
      for (let i = 0; i < 260; i++) {
        const yy = horizon + Math.pow(rnd(), 1.6) * (h - horizon)
        g.fillRect(rnd() * w, yy, 6 + rnd() * 30 * ((yy - horizon) / (h - horizon) + 0.2), 1)
      }
      g.globalAlpha = 1
    }),

  sign: (text = 'SOLENNE') =>
    make('sign' + text, 1024, 192, (g, w, h) => {
      g.clearRect(0, 0, w, h)
      g.fillStyle = '#e2c48e'
      g.font = '500 112px "Cormorant Garamond", Georgia, serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      if ('letterSpacing' in g) g.letterSpacing = '28px'
      g.fillText(text, w / 2 + 14, h / 2 + 6)
    }),
}

export { mulberry32, fbm }
