import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { M, useToggle, useTod } from '../core'
import { mat } from '../materials'
import { tex } from '../textures'
import * as g from '../geo'

const lampIntensity = (tod) => (tod === 'night' ? 5 : tod === 'golden' ? 2.4 : 0.9)

/** Ceramic table lamp with linen shade & a real point light. */
export function TableLamp({ glaze = '#d9cbb4', ...props }) {
  const on = useToggle('lampsOn')
  const tod = useTod()
  const base = useMemo(
    () =>
      g.lathe('lampbase', [
        [0, 0],
        [0.07, 0],
        [0.075, 0.02],
        [0.11, 0.1],
        [0.12, 0.17],
        [0.1, 0.25],
        [0.04, 0.31],
        [0.02, 0.33],
        [0, 0.33],
      ]),
    [],
  )
  return (
    <group {...props}>
      <M g={base} m={mat.ceramic(glaze)} />
      <M g={g.cyl(0.008, 0.008, 0.14, 12)} m={mat.brass()} p={[0, 0.4, 0]} />
      <M g={g.cyl(0.13, 0.17, 0.24, 40, true)} m={mat.shade(on)} p={[0, 0.5, 0]} cast={false} />
      <M g={g.sph(0.025, 12, 8)} m={on ? mat.glow('#ffe1b0', 4) : mat.paint('#eee')} p={[0, 0.47, 0]} cast={false} />
      {on && <pointLight position={[0, 0.47, 0]} intensity={lampIntensity(tod)} distance={4.5} decay={2} color="#ffc98a" />}
    </group>
  )
}

/** Fiddle-leaf style indoor plant in a ceramic planter. */
export function Plant({ scale = 1, pot = '#2b2a28', seed = 1, ...props }) {
  const leaves = useMemo(() => {
    const arr = []
    let s = seed * 9301
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < 34; i++) {
      const h = 0.45 + rnd() * 1.05
      const a = rnd() * Math.PI * 2
      const r = 0.06 + (1 - h / 1.6) * 0.28 * rnd()
      arr.push({ p: [Math.cos(a) * r, h, Math.sin(a) * r], r: [-0.6 - rnd() * 0.6, a + Math.PI / 2, 0], s: 1 + rnd() * 0.9 })
    }
    return arr
  }, [seed])
  const potG = useMemo(
    () =>
      g.lathe('pot', [
        [0, 0],
        [0.17, 0],
        [0.2, 0.05],
        [0.22, 0.38],
        [0.2, 0.4],
        [0, 0.4],
      ]),
    [],
  )
  return (
    <group scale={scale} {...props}>
      <M g={potG} m={mat.ceramic(pot)} />
      <M g={g.cyl(0.19, 0.19, 0.02, 24)} m={mat.paint('#3a2a1e', 1)} p={[0, 0.38, 0]} />
      <M g={g.cyl(0.012, 0.016, 1.2, 8)} m={mat.paint('#5c4a33', 0.9)} p={[0, 0.95, 0]} />
      {leaves.map((l, i) => (
        <M key={i} g={g.leaf()} m={mat.leaf(i % 3 ? '#3c5c32' : '#4d7040')} p={l.p} r={l.r} s={[l.s * 1.5, l.s * 1.5, l.s * 1.5]} />
      ))}
    </group>
  )
}

/** Thin rug with a woven border texture. */
export function Rug({ w = 3, d = 2, base = '#d9cfbf', border = '#a88b5d', ...props }) {
  const m = useMemo(() => mat.texture('rug' + base + border, tex.rug(base, border), 1), [base, border])
  return <M g={g.rbox(w, 0.014, d, 0.006, 2)} m={m} p={[0, 0.008, 0]} cast={false} {...props} />
}

/** Framed artwork (canvas-painted abstract). */
export function Art({ w = 1.2, h = 0.9, palette, frame = 'brass', ...props }) {
  const m = useMemo(() => mat.texture('art' + (palette || []).join(''), tex.art(palette), 0.8), [palette])
  const fm = frame === 'brass' ? mat.brass() : mat.walnut()
  return (
    <group {...props}>
      <M g={g.box(w + 0.06, h + 0.06, 0.04)} m={fm} />
      <M g={g.plane(w, h)} m={m} p={[0, 0, 0.021]} cast={false} />
    </group>
  )
}

/** Sheers + heavier drapes either side of a window (local XY plane facing +z). */
export function Curtains({ width = 3, height = 2.8, drape = '#b9ab95', ...props }) {
  return (
    <group {...props}>
      <M g={g.curtain(width, height, 14, 0.03)} m={mat.sheer()} p={[0, height / 2, 0]} cast={false} />
      <M g={g.curtain(0.7, height, 4, 0.07)} m={mat.drape(drape)} p={[-width / 2 - 0.2, height / 2, 0.08]} />
      <M g={g.curtain(0.7, height, 4, 0.07)} m={mat.drape(drape)} p={[width / 2 + 0.2, height / 2, 0.08]} />
      <M g={g.cyl(0.015, 0.015, width + 1.6, 10)} m={mat.brass()} p={[0, height + 0.04, 0.05]} r={[0, 0, Math.PI / 2]} />
    </group>
  )
}

/** Animated value helper: eases a ref'd number toward a target every frame. */
export function useEase(target, speed = 4) {
  const v = useRef(target)
  useFrame((_, dt) => {
    v.current = THREE.MathUtils.damp(v.current, target, speed, Math.min(dt, 0.05))
  })
  return v
}

/** Books row as one instanced mesh with per-book colours. */
export function Books({ count = 14, width = 0.8, seed = 3, ...props }) {
  const ref = useRef()
  const data = useMemo(() => {
    let s = seed * 777
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    const cols = ['#7a2e24', '#22343f', '#c9b48f', '#3d4a35', '#e7dfd1', '#6b4d32', '#1d1d1f', '#9c7b4c']
    let x = -width / 2
    const out = []
    for (let i = 0; i < count && x < width / 2 - 0.02; i++) {
      const t = 0.025 + rnd() * 0.03
      const h = 0.2 + rnd() * 0.1
      const d = 0.15 + rnd() * 0.05
      out.push({ x: x + t / 2, t, h, d, c: cols[Math.floor(rnd() * cols.length)], tilt: rnd() > 0.92 ? 0.15 : 0 })
      x += t + 0.002
    }
    return out
  }, [count, width, seed])
  const setup = (mesh) => {
    if (!mesh) return
    ref.current = mesh
    const m4 = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    data.forEach((b, i) => {
      q.setFromEuler(new THREE.Euler(0, 0, b.tilt))
      m4.compose(new THREE.Vector3(b.x, b.h / 2, 0), q, new THREE.Vector3(b.t, b.h, b.d))
      mesh.setMatrixAt(i, m4)
      mesh.setColorAt(i, new THREE.Color(b.c))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
  return (
    <instancedMesh ref={setup} args={[g.box(1, 1, 1), mat.paint('#ffffff', 0.7), data.length]} castShadow receiveShadow {...props} />
  )
}

/** Sculptural vase with dried branches. */
export function Vase({ color = '#cbbfae', ...props }) {
  const vg = useMemo(
    () =>
      g.lathe('vase', [
        [0, 0],
        [0.06, 0],
        [0.1, 0.08],
        [0.11, 0.16],
        [0.06, 0.28],
        [0.035, 0.34],
        [0.045, 0.37],
        [0, 0.37],
      ]),
    [],
  )
  const br = useMemo(
    () => [
      g.tube('br1', [[0, 0.3, 0], [0.05, 0.6, 0.02], [0.14, 0.85, 0.05], [0.22, 1.0, 0.04]], 0.006, 24, 5),
      g.tube('br2', [[0, 0.3, 0], [-0.04, 0.55, -0.02], [-0.12, 0.78, 0.02], [-0.16, 0.95, -0.05]], 0.006, 24, 5),
      g.tube('br3', [[0, 0.3, 0], [0.01, 0.6, -0.05], [0.02, 0.9, -0.12]], 0.005, 24, 5),
    ],
    [],
  )
  return (
    <group {...props}>
      <M g={vg} m={mat.ceramic(color)} />
      {br.map((b, i) => (
        <M key={i} g={b} m={mat.paint('#6e5a43', 0.9)} />
      ))}
    </group>
  )
}
