// Cached geometries + small custom shapes (pillows, curtains, palm fronds…).
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const G = new Map()
const get = (key, fn) => {
  if (!G.has(key)) G.set(key, fn())
  return G.get(key)
}
const k = (...a) => a.map((n) => (typeof n === 'number' ? n.toFixed(3) : n)).join('|')

export const box = (w, h, d) => get(k('box', w, h, d), () => new THREE.BoxGeometry(w, h, d))

export const rbox = (w, h, d, r = 0.02, s = 3) =>
  get(k('rbox', w, h, d, r, s), () => {
    const rr = Math.min(r, Math.min(w, h, d) / 2 - 0.0005)
    return new RoundedBoxGeometry(w, h, d, s, Math.max(rr, 0.0005))
  })

export const cyl = (rt, rb, h, seg = 32, open = false) =>
  get(k('cyl', rt, rb, h, seg, open ? 1 : 0), () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open))

export const sph = (r, ws = 32, hs = 20) => get(k('sph', r, ws, hs), () => new THREE.SphereGeometry(r, ws, hs))

export const halfSph = (r) =>
  get(k('hsph', r), () => new THREE.SphereGeometry(r, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2))

export const torus = (r, t, rs = 12, ts = 48, arc = Math.PI * 2) =>
  get(k('torus', r, t, rs, ts, arc), () => new THREE.TorusGeometry(r, t, rs, ts, arc))

export const plane = (w, h) => get(k('plane', w, h), () => new THREE.PlaneGeometry(w, h))

export const circle = (r, seg = 48) => get(k('circle', r, seg), () => new THREE.CircleGeometry(r, seg))

export const ring = (ri, ro, seg = 64) => get(k('ring', ri, ro, seg), () => new THREE.RingGeometry(ri, ro, seg))

export const lathe = (key, pts, seg = 40) =>
  get('lathe' + key, () => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg))

export const tube = (key, pts, r = 0.01, seg = 64, radial = 10) =>
  get('tube' + key, () => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)))
    return new THREE.TubeGeometry(curve, seg, r, radial, false)
  })

/** Puffy pillow / cushion lying flat: width x, thickness y, length z. */
export const pillow = (w, t, l, puff = 1) =>
  get(k('pillow', w, t, l, puff), () => {
    let g = new THREE.BoxGeometry(w, t, l, 16, 4, 16)
    g.deleteAttribute('normal')
    g.deleteAttribute('uv')
    g = mergeVertices(g)
    const p = g.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      const nx = v.x / (w / 2)
      const nz = v.z / (l / 2)
      const f = Math.sqrt(Math.max(0, (1 - nx * nx * nx * nx) * (1 - nz * nz * nz * nz)))
      v.y *= 0.18 + 0.82 * Math.pow(f, 0.7 * puff)
      // pinch the corners slightly
      v.x *= 1 - 0.06 * nz * nz
      v.z *= 1 - 0.06 * nx * nx
      p.setXYZ(i, v.x, v.y, v.z)
    }
    const uv = new Float32Array(p.count * 2)
    for (let i = 0; i < p.count; i++) {
      uv[i * 2] = p.getX(i) / w + 0.5
      uv[i * 2 + 1] = p.getZ(i) / l + 0.5
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    g.computeVertexNormals()
    return g
  })

/** Folded curtain panel in the XY plane. */
export const curtain = (w, h, folds = 6, amp = 0.05) =>
  get(k('curtain', w, h, folds, amp), () => {
    const g = new THREE.PlaneGeometry(w, h, folds * 10, 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      p.setZ(i, Math.sin((x / w) * folds * Math.PI * 2) * amp)
    }
    g.computeVertexNormals()
    return g
  })

/** A palm frond: a narrow plane that arcs downward, origin at its base. */
export const frond = () =>
  get('frond', () => {
    const L = 4.2
    const g = new THREE.PlaneGeometry(1.1, L, 6, 14)
    g.translate(0, L / 2, 0)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i)
      const t = y / L
      const width = Math.sin(Math.PI * Math.min(1, t * 1.05)) * (1 - t * 0.5)
      const nx = x * width
      // arc forward and drop
      const z = Math.sin(t * Math.PI * 0.55) * L * 0.55
      const yy = Math.sin(t * Math.PI * 0.6) * L * 0.45 - t * t * 1.1
      // V-fold along the spine
      const fold = Math.abs(nx) * 0.35
      p.setXYZ(i, nx, yy + fold, z)
    }
    g.computeVertexNormals()
    return g
  })

/** Leaf for indoor plants: an ellipse-ish shape. */
export const leaf = () =>
  get('leaf', () => {
    const s = new THREE.Shape()
    s.moveTo(0, 0)
    s.bezierCurveTo(0.06, 0.04, 0.07, 0.16, 0, 0.24)
    s.bezierCurveTo(-0.07, 0.16, -0.06, 0.04, 0, 0)
    const g = new THREE.ShapeGeometry(s, 8)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i)
      p.setZ(i, Math.sin((y / 0.24) * Math.PI) * 0.025 - Math.abs(p.getX(i)) * 0.2)
    }
    g.computeVertexNormals()
    return g
  })
