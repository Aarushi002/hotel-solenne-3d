import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { M, useToggle, useTod } from '../core'
import { mat } from '../materials'
import * as g from '../geo'
import { Books, Vase } from './common'

/** Three-seat sofa with feather cushions & brass sabots. Front faces +z. */
export function Sofa({ color = '#d8cfc0', accent = '#2f4a45', accent2 = '#c8a46a', ...props }) {
  const f = mat.velvet(color)
  const W = 2.6
  return (
    <group {...props}>
      {[-1.22, 1.22].map((x) =>
        [-0.4, 0.4].map((z) => <M key={x + '' + z} g={g.cyl(0.025, 0.02, 0.1, 12)} m={mat.brass()} p={[x, 0.05, z]} />),
      )}
      <M g={g.rbox(W, 0.24, 0.95, 0.05)} m={f} p={[0, 0.22, 0]} />
      <M g={g.rbox(W, 0.6, 0.22, 0.08)} m={f} p={[0, 0.52, -0.37]} />
      <M g={g.rbox(0.22, 0.58, 0.95, 0.09, 4)} m={f} p={[-W / 2 + 0.11, 0.41, 0]} />
      <M g={g.rbox(0.22, 0.58, 0.95, 0.09, 4)} m={f} p={[W / 2 - 0.11, 0.41, 0]} />
      {[-0.73, 0, 0.73].map((x) => (
        <group key={x}>
          <M g={g.pillow(0.72, 0.2, 0.74, 0.5)} m={f} p={[x, 0.42, 0.08]} />
          <M g={g.rbox(0.72, 0.5, 0.2, 0.09, 4)} m={f} p={[x, 0.68, -0.22]} r={[-0.16, 0, 0]} />
        </group>
      ))}
      <M g={g.pillow(0.48, 0.16, 0.48)} m={mat.velvet(accent)} p={[-0.95, 0.72, -0.08]} r={[-1.2, 0, 0.12]} />
      <M g={g.pillow(0.44, 0.15, 0.44)} m={mat.fabric(accent2)} p={[-0.6, 0.7, -0.06]} r={[-1.15, 0.1, -0.05]} />
      <M g={g.pillow(0.48, 0.16, 0.48)} m={mat.velvet(accent)} p={[0.95, 0.72, -0.08]} r={[-1.2, 0, -0.12]} />
      {/* throw */}
      <M g={g.rbox(0.5, 0.03, 0.9, 0.012)} m={mat.fabric('#efe7da')} p={[1.0, 0.535, 0.1]} r={[0, 0.1, 0]} />
      <M g={g.rbox(0.5, 0.32, 0.03, 0.012)} m={mat.fabric('#efe7da')} p={[1.02, 0.39, 0.55]} r={[0, 0.1, 0]} />
    </group>
  )
}

export function Armchair({ color = '#2f4a45', ...props }) {
  const f = mat.fabric(color)
  const leg = (x, z) => <M g={g.cyl(0.02, 0.012, 0.18, 10)} m={mat.walnut()} p={[x, 0.09, z]} r={[z > 0 ? 0.12 : -0.12, 0, x > 0 ? -0.12 : 0.12]} />
  return (
    <group {...props}>
      {leg(-0.32, 0.3)}
      {leg(0.32, 0.3)}
      {leg(-0.32, -0.3)}
      {leg(0.32, -0.3)}
      <M g={g.rbox(0.82, 0.2, 0.8, 0.06)} m={f} p={[0, 0.27, 0]} />
      <M g={g.pillow(0.6, 0.16, 0.62, 0.6)} m={f} p={[0, 0.42, 0.06]} />
      <M g={g.rbox(0.82, 0.55, 0.18, 0.09, 4)} m={f} p={[0, 0.6, -0.32]} r={[-0.1, 0, 0]} />
      <M g={g.rbox(0.12, 0.34, 0.78, 0.06, 4)} m={f} p={[-0.37, 0.5, 0]} />
      <M g={g.rbox(0.12, 0.34, 0.78, 0.06, 4)} m={f} p={[0.37, 0.5, 0]} />
    </group>
  )
}

export function CoffeeTable(props) {
  const flutes = useMemo(() => Array.from({ length: 20 }, (_, i) => (i / 20) * Math.PI * 2), [])
  return (
    <group {...props}>
      <M g={g.cyl(0.56, 0.56, 0.045, 64)} m={mat.marbleDark()} p={[0, 0.4, 0]} />
      <M g={g.cyl(0.26, 0.3, 0.38, 48)} m={mat.travertine(0.6)} p={[0, 0.19, 0]} />
      {flutes.map((a) => (
        <M key={a} g={g.cyl(0.03, 0.03, 0.38, 10)} m={mat.travertine(0.3)} p={[Math.cos(a) * 0.28, 0.19, Math.sin(a) * 0.28]} />
      ))}
      {/* styling */}
      <M g={g.box(0.32, 0.04, 0.24)} m={mat.paint('#e8dfd0', 0.8)} p={[-0.18, 0.445, 0.1]} r={[0, 0.2, 0]} />
      <M g={g.box(0.28, 0.035, 0.22)} m={mat.paint('#2f4a45', 0.8)} p={[-0.18, 0.483, 0.1]} r={[0, 0.35, 0]} />
      <M g={g.sph(0.05, 20, 14)} m={mat.brass()} p={[-0.16, 0.55, 0.1]} />
      <Vase position={[0.22, 0.42, -0.12]} />
      <M g={g.cyl(0.14, 0.1, 0.06, 32)} m={mat.ceramic('#2b2a28')} p={[0.2, 0.455, 0.25]} />
    </group>
  )
}

function Flames({ on }) {
  const ref = useRef([])
  const light = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    ref.current.forEach((m, i) => {
      if (!m) return
      m.scale.y = on ? 0.6 + Math.abs(Math.sin(t * (3 + i * 0.7) + i)) * 0.6 + Math.sin(t * 11 + i * 3) * 0.08 : 0.001
    })
    if (light.current) light.current.intensity = on ? 2.2 + Math.sin(t * 9) * 0.3 + Math.sin(t * 23) * 0.2 : 0
  })
  return (
    <group>
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={i} ref={(el) => (ref.current[i] = el)} position={[-0.75 + i * 0.115, 0, 0]}>
          <coneGeometry args={[0.05, 0.28, 8, 1, true]} />
          <meshBasicMaterial
            color={new THREE.Color(i % 2 ? '#ff9a3c' : '#ffc46b').multiplyScalar(3)}
            toneMapped={false}
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
      <pointLight ref={light} position={[0, 0.3, 0.4]} distance={5} decay={2} color="#ff9a4a" />
    </group>
  )
}

/** Walnut slat media wall + TV + linear fireplace in marble. Attach to wall, faces +z. */
export function MediaWall({ width = 4.2, height = 3.3, ...props }) {
  const on = useToggle('fireplaceOn')
  const slats = useMemo(() => {
    const n = Math.floor(width / 0.07)
    return Array.from({ length: n }, (_, i) => -width / 2 + 0.035 + i * 0.07)
  }, [width])
  const ref = useRef()
  const setup = (mesh) => {
    if (!mesh || ref.current === mesh) return
    ref.current = mesh
    const m4 = new THREE.Matrix4()
    slats.forEach((x, i) => {
      m4.makeTranslation(x, height / 2, 0.03)
      mesh.setMatrixAt(i, m4)
    })
    mesh.instanceMatrix.needsUpdate = true
  }
  return (
    <group {...props}>
      <M g={g.box(width, height, 0.02)} m={mat.paint('#1d1610', 0.9)} p={[0, height / 2, 0.01]} />
      <instancedMesh ref={setup} args={[g.box(0.045, height, 0.04), mat.walnut(), slats.length]} castShadow receiveShadow />
      {/* marble fireplace surround */}
      <M g={g.box(2.4, 0.95, 0.36)} m={mat.marble()} p={[0, 0.475, 0.2]} />
      <M g={g.box(1.9, 0.36, 0.1)} m={mat.paint('#0c0b0a', 0.9)} p={[0, 0.48, 0.33]} />
      <M g={g.box(1.9, 0.04, 0.12)} m={mat.blackMetal()} p={[0, 0.31, 0.34]} />
      <group position={[0, 0.34, 0.33]}>
        <Flames on={on} />
      </group>
      <M g={g.plane(1.9, 0.36)} m={mat.glass(0.12, '#ffffff')} p={[0, 0.48, 0.385]} cast={false} />
      {/* TV */}
      <M g={g.box(1.68, 0.96, 0.03)} m={mat.blackMetal()} p={[0, 1.75, 0.07]} />
      <M g={g.plane(1.64, 0.92)} m={mat.blackGlass()} p={[0, 1.75, 0.086]} cast={false} />
      {/* styled objects on the mantle */}
      <Vase position={[-0.95, 0.95, 0.22]} scale={0.9} />
      <M g={g.box(0.22, 0.28, 0.16)} m={mat.ceramic('#e9e2d6')} p={[0.9, 1.09, 0.22]} />
      <M g={g.sph(0.07, 20, 14)} m={mat.brass()} p={[0.62, 1.02, 0.24]} />
    </group>
  )
}

/** Polished brass arc lamp with marble base. Arc reaches toward +x. */
export function ArcLamp(props) {
  const on = useToggle('lampsOn')
  const tod = useTod()
  const arc = useMemo(
    () =>
      g.tube(
        'arc',
        [
          [0, 0.1, 0],
          [0.05, 1.2, 0],
          [0.35, 2.0, 0],
          [1.0, 2.25, 0],
          [1.6, 1.95, 0],
          [1.72, 1.75, 0],
        ],
        0.014,
        80,
        10,
      ),
    [],
  )
  return (
    <group {...props}>
      <M g={g.box(0.36, 0.14, 0.24)} m={mat.marble()} p={[0, 0.07, 0]} />
      <M g={arc} m={mat.brass()} />
      <group position={[1.72, 1.75, 0]}>
        <M g={g.halfSph(0.2)} m={mat.brass()} p={[0, -0.16, 0]} r={[0, 0, 0]} s={[1, 0.7, 1]} />
        <M g={g.circle(0.19)} m={on ? mat.glow('#ffd9a8', 2.5) : mat.paint('#ddd')} p={[0, -0.161, 0]} r={[Math.PI / 2, 0, 0]} cast={false} />
        {on && <pointLight position={[0, -0.3, 0]} intensity={tod === 'night' ? 5 : 2} distance={5} decay={2} color="#ffcf91" />}
      </group>
    </group>
  )
}

/** Open walnut shelving with books & objects. Attach to wall, faces +z. */
export function Bookshelf({ width = 2.2, height = 2.6, ...props }) {
  const w = mat.walnut()
  const shelves = [0.1, 0.62, 1.14, 1.66, 2.18]
  return (
    <group {...props}>
      <M g={g.box(width, height, 0.02)} m={mat.paint('#2a2119', 0.9)} p={[0, height / 2, 0.01]} />
      <M g={g.box(0.04, height, 0.36)} m={w} p={[-width / 2 + 0.02, height / 2, 0.18]} />
      <M g={g.box(0.04, height, 0.36)} m={w} p={[width / 2 - 0.02, height / 2, 0.18]} />
      <M g={g.box(0.04, height, 0.36)} m={w} p={[0, height / 2, 0.18]} />
      {shelves.map((y, i) => (
        <group key={y}>
          <M g={g.box(width, 0.035, 0.36)} m={w} p={[0, y, 0.18]} />
          {i < shelves.length - 1 && (
            <>
              <Books position={[-width / 4 - (i % 2) * 0.1, y + 0.018, 0.2]} width={0.7 - (i % 2) * 0.3} seed={i + 2} />
              <Books position={[width / 4 + (i % 2) * 0.12, y + 0.018, 0.2]} width={0.45 + (i % 2) * 0.25} seed={i + 9} />
              {i % 2 === 0 && <M g={g.sph(0.07, 20, 14)} m={mat.ceramic(i ? '#2b2a28' : '#e8e0d2')} p={[-0.3 + i * 0.15, y + 0.09, 0.2]} />}
              {i % 2 === 1 && <M g={g.cyl(0.05, 0.07, 0.22, 24)} m={mat.ceramic('#b86d4b')} p={[-0.2, y + 0.13, 0.2]} />}
            </>
          )}
        </group>
      ))}
    </group>
  )
}
