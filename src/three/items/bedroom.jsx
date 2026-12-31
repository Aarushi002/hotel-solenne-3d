import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { M, useToggle } from '../core'
import { mat } from '../materials'
import * as g from '../geo'
import { TableLamp } from './common'

/** King bed: plinth, mattress, duvet, runner, channel-tufted headboard, layered pillows. Front faces +z. */
export function Bed({ head = '#cdbda6', accent = '#a65a3c', ...props }) {
  const fab = mat.fabric(head)
  const linen = mat.linen()
  const acc = mat.velvet(accent)
  const channels = useMemo(() => Array.from({ length: 7 }, (_, i) => -0.96 + i * 0.32), [])
  return (
    <group {...props}>
      {/* plinth */}
      <M g={g.box(1.9, 0.06, 2.0)} m={mat.blackMetal()} p={[0, 0.03, 0.05]} />
      <M g={g.rbox(2.12, 0.26, 2.2, 0.04)} m={fab} p={[0, 0.19, 0.05]} />
      {/* mattress */}
      <M g={g.rbox(1.98, 0.26, 2.08, 0.07)} m={linen} p={[0, 0.45, 0.05]} />
      {/* duvet with overhang */}
      <M g={g.rbox(2.1, 0.11, 1.62, 0.05)} m={linen} p={[0, 0.6, 0.3]} />
      <M g={g.rbox(0.05, 0.36, 1.62, 0.02)} m={linen} p={[-1.06, 0.45, 0.3]} />
      <M g={g.rbox(0.05, 0.36, 1.62, 0.02)} m={linen} p={[1.06, 0.45, 0.3]} />
      <M g={g.rbox(2.1, 0.36, 0.05, 0.02)} m={linen} p={[0, 0.45, 1.12]} />
      {/* folded edge */}
      <M g={g.pillow(2.08, 0.1, 0.34, 0.6)} m={linen} p={[0, 0.66, -0.42]} />
      {/* velvet runner */}
      <M g={g.rbox(2.16, 0.05, 0.52, 0.02)} m={acc} p={[0, 0.67, 0.74]} />
      <M g={g.rbox(0.04, 0.3, 0.52, 0.015)} m={acc} p={[-1.09, 0.52, 0.74]} />
      <M g={g.rbox(0.04, 0.3, 0.52, 0.015)} m={acc} p={[1.09, 0.52, 0.74]} />
      {/* headboard */}
      <M g={g.box(2.42, 1.42, 0.06)} m={mat.walnut()} p={[0, 0.98, -1.06]} />
      {channels.map((x) => (
        <M key={x} g={g.rbox(0.3, 1.26, 0.12, 0.055, 4)} m={fab} p={[x, 0.98, -1.0]} />
      ))}
      <M g={g.box(2.44, 0.025, 0.1)} m={mat.brass()} p={[0, 1.7, -1.04]} />
      {/* pillows */}
      <M g={g.pillow(0.78, 0.2, 0.6)} m={linen} p={[-0.48, 0.92, -0.82]} r={[-1.25, 0, 0]} />
      <M g={g.pillow(0.78, 0.2, 0.6)} m={linen} p={[0.48, 0.92, -0.82]} r={[-1.25, 0, 0]} />
      <M g={g.pillow(0.74, 0.18, 0.5)} m={linen} p={[-0.46, 0.8, -0.64]} r={[-1.05, 0, 0]} />
      <M g={g.pillow(0.74, 0.18, 0.5)} m={linen} p={[0.46, 0.8, -0.64]} r={[-1.05, 0, 0]} />
      <M g={g.pillow(0.46, 0.16, 0.46)} m={acc} p={[-0.32, 0.77, -0.5]} r={[-1.0, 0, 0.08]} />
      <M g={g.pillow(0.46, 0.16, 0.46)} m={acc} p={[0.32, 0.77, -0.5]} r={[-1.0, 0, -0.08]} />
      <M g={g.pillow(0.56, 0.13, 0.3)} m={mat.fabric('#e8dcc8')} p={[0, 0.74, -0.38]} r={[-1.0, 0, 0]} />
    </group>
  )
}

/** Walnut nightstand with marble top, drawer that slides open, brass pulls. */
export function Nightstand({ lamp = true, glaze, ...props }) {
  const open = useToggle('nightstandOpen')
  const drawer = useRef()
  useFrame((_, dt) => {
    if (drawer.current) drawer.current.position.z = THREE.MathUtils.damp(drawer.current.position.z, open ? 0.3 : 0, 6, dt)
  })
  const w = mat.walnut()
  return (
    <group {...props}>
      <M g={g.box(0.5, 0.04, 0.4)} m={mat.brass()} p={[0, 0.02, 0]} />
      <M g={g.box(0.56, 0.48, 0.44)} m={w} p={[0, 0.28, 0]} />
      <M g={g.box(0.58, 0.03, 0.46)} m={mat.marble()} p={[0, 0.535, 0]} />
      <group ref={drawer}>
        <M g={g.box(0.52, 0.2, 0.02)} m={w} p={[0, 0.4, 0.225]} />
        <M g={g.box(0.5, 0.17, 0.38)} m={mat.oak()} p={[0, 0.4, 0.03]} />
        <M g={g.box(0.14, 0.015, 0.02)} m={mat.brass()} p={[0, 0.4, 0.245]} />
        <M g={g.box(0.12, 0.03, 0.16)} m={mat.paint('#203040', 0.6)} p={[-0.08, 0.46, 0.05]} />
      </group>
      <M g={g.box(0.52, 0.2, 0.02)} m={w} p={[0, 0.17, 0.225]} />
      <M g={g.box(0.14, 0.015, 0.02)} m={mat.brass()} p={[0, 0.17, 0.245]} />
      {lamp && <TableLamp glaze={glaze} position={[0.05, 0.55, -0.04]} />}
    </group>
  )
}

function Garment({ x, color, len = 0.9 }) {
  return (
    <group position={[x, 0, 0]}>
      <M g={g.box(0.01, 0.06, 0.4)} m={mat.oak()} p={[0, -0.06, 0]} />
      <M g={g.torus(0.02, 0.004, 6, 16, Math.PI)} m={mat.chrome()} p={[0, 0, 0]} r={[0, Math.PI / 2, 0]} />
      <M g={g.rbox(0.035, len, 0.46, 0.015)} m={mat.fabric(color, 0.3)} p={[0, -0.08 - len / 2, 0]} />
    </group>
  )
}

/** Four-door walnut wardrobe with lit interior; doors swing open. Front faces +z. */
export function Wardrobe(props) {
  const open = useToggle('wardrobeOpen')
  const doors = useRef([])
  const W = 2.4
  const H = 2.6
  const D = 0.62
  useFrame((_, dt) => {
    doors.current.forEach((d, i) => {
      if (!d) return
      const target = open ? (i % 2 === 0 ? -1 : 1) * 1.45 : 0
      d.rotation.y = THREE.MathUtils.damp(d.rotation.y, target, 4, dt)
    })
  })
  const w = mat.walnut()
  const inner = mat.oak()
  const garments = ['#efe9df', '#c3b29a', '#1f2a38', '#6b4436', '#e6e1d8', '#394a3c', '#d7cbb7', '#2a2a2c']
  const hinges = [
    [-W / 2, -1],
    [-0.005, 1],
    [0.005, -1],
    [W / 2, 1],
  ]
  return (
    <group {...props}>
      {/* carcass */}
      <M g={g.box(W, H, 0.03)} m={inner} p={[0, H / 2, -D / 2 + 0.015]} />
      <M g={g.box(0.03, H, D)} m={w} p={[-W / 2 + 0.015, H / 2, 0]} />
      <M g={g.box(0.03, H, D)} m={w} p={[W / 2 - 0.015, H / 2, 0]} />
      <M g={g.box(W, 0.03, D)} m={w} p={[0, H - 0.015, 0]} />
      <M g={g.box(W, 0.08, D)} m={mat.blackMetal()} p={[0, 0.04, 0]} />
      <M g={g.box(0.025, H - 0.1, D - 0.04)} m={inner} p={[0, H / 2, -0.01]} />
      {/* LED strip */}
      <M g={g.box(W - 0.1, 0.012, 0.02)} m={mat.glow('#fff0d6', open ? 3 : 0.2)} p={[0, H - 0.05, D / 2 - 0.08]} cast={false} />
      {open && <pointLight position={[0, H - 0.3, 0.1]} intensity={1.4} distance={3} decay={2} color="#ffe6c4" />}
      {/* left: hanging */}
      <M g={g.cyl(0.012, 0.012, W / 2 - 0.08, 10)} m={mat.chrome()} p={[-W / 4, 2.05, 0]} r={[0, 0, Math.PI / 2]} />
      <M g={g.box(W / 2 - 0.05, 0.025, D - 0.05)} m={inner} p={[-W / 4, 2.3, 0]} />
      {garments.map((c, i) => (
        <group key={i} position={[0, 2.05, 0]}>
          <Garment x={-1.08 + i * 0.13} color={c} len={i % 3 === 2 ? 1.25 : 0.9} />
        </group>
      ))}
      {/* right: shelves + folded stacks */}
      {[0.85, 1.35, 1.85, 2.3].map((y, si) => (
        <group key={y}>
          <M g={g.box(W / 2 - 0.05, 0.025, D - 0.05)} m={inner} p={[W / 4, y, 0]} />
          {si < 3 &&
            [0.18, 0.6, 1.0].map((x, j) => (
              <group key={x}>
                {Array.from({ length: 2 + ((si + j) % 2) }, (_, k) => (
                  <M
                    key={k}
                    g={g.rbox(0.34, 0.075, 0.3, 0.025)}
                    m={mat.fabric(garments[(si * 3 + j + k) % garments.length], 0.3)}
                    p={[x, y + 0.05 + k * 0.078, 0]}
                  />
                ))}
              </group>
            ))}
        </group>
      ))}
      {/* drawers bottom right */}
      {[0.25, 0.6].map((y) => (
        <group key={y}>
          <M g={g.box(W / 2 - 0.08, 0.3, 0.02)} m={w} p={[W / 4, y, D / 2 - 0.12]} />
          <M g={g.box(0.25, 0.012, 0.015)} m={mat.brass()} p={[W / 4, y + 0.08, D / 2 - 0.105]} />
        </group>
      ))}
      {/* shoes */}
      {[-1.0, -0.75, -0.5, -0.25].map((x, i) => (
        <M key={x} g={g.rbox(0.1, 0.08, 0.26, 0.03)} m={mat.paint(i % 2 ? '#3a2418' : '#111', 0.35)} p={[x, 0.13, 0.02]} />
      ))}
      {/* doors */}
      {hinges.map(([hx], i) => (
        <group key={i} ref={(el) => (doors.current[i] = el)} position={[hx, 0, D / 2 + 0.012]}>
          <M g={g.box(0.595, H - 0.1, 0.024)} m={w} p={[(i % 2 === 0 ? 1 : -1) * 0.2975, H / 2 + 0.02, 0]} />
          <M g={g.box(0.5, H - 0.3, 0.004)} m={mat.walnut(1)} p={[(i % 2 === 0 ? 1 : -1) * 0.2975, H / 2 + 0.02, 0.013]} cast={false} />
          {/* brass pull on the meeting edge */}
          <M
            g={g.box(0.018, 0.9, 0.03)}
            m={mat.brass()}
            p={[(i % 2 === 0 ? 1 : -1) * 0.55, 1.15, 0.03]}
          />
        </group>
      ))}
    </group>
  )
}

/** Bouclé lounge chair with oak frame. Front faces +z. */
export function LoungeChair({ color = '#ece4d6', ...props }) {
  const f = mat.fabric(color, 0.8)
  const o = mat.oak()
  const leg = (x, z, rx, rz) => <M g={g.cyl(0.018, 0.014, 0.36, 10)} m={o} p={[x, 0.17, z]} r={[rx, 0, rz]} />
  return (
    <group {...props}>
      {leg(-0.3, 0.28, 0.15, 0.1)}
      {leg(0.3, 0.28, 0.15, -0.1)}
      {leg(-0.3, -0.28, -0.15, 0.1)}
      {leg(0.3, -0.28, -0.15, -0.1)}
      <M g={g.rbox(0.74, 0.08, 0.72, 0.03)} m={o} p={[0, 0.36, 0]} />
      <M g={g.pillow(0.7, 0.18, 0.66, 0.8)} m={f} p={[0, 0.46, 0.02]} />
      <M g={g.rbox(0.76, 0.62, 0.2, 0.1, 4)} m={f} p={[0, 0.72, -0.32]} r={[-0.22, 0, 0]} />
      <M g={g.rbox(0.14, 0.32, 0.7, 0.07, 4)} m={f} p={[-0.37, 0.55, 0]} />
      <M g={g.rbox(0.14, 0.32, 0.7, 0.07, 4)} m={f} p={[0.37, 0.55, 0]} />
      <M g={g.pillow(0.4, 0.12, 0.3)} m={mat.velvet('#a65a3c')} p={[0, 0.66, -0.16]} r={[-1.2, 0, 0]} />
    </group>
  )
}

export function SideTable(props) {
  return (
    <group {...props}>
      <M g={g.cyl(0.22, 0.22, 0.03, 40)} m={mat.travertine(0.5)} p={[0, 0.5, 0]} />
      <M g={g.cyl(0.12, 0.14, 0.49, 40)} m={mat.travertine(0.5)} p={[0, 0.245, 0]} />
    </group>
  )
}

export function Bench({ color = '#a65a3c', ...props }) {
  return (
    <group {...props}>
      {[-0.65, 0.65].map((x) => (
        <group key={x}>
          <M g={g.box(0.03, 0.42, 0.03)} m={mat.brass()} p={[x, 0.21, 0.17]} />
          <M g={g.box(0.03, 0.42, 0.03)} m={mat.brass()} p={[x, 0.21, -0.17]} />
        </group>
      ))}
      <M g={g.rbox(1.5, 0.14, 0.44, 0.05)} m={mat.velvet(color)} p={[0, 0.47, 0]} />
    </group>
  )
}

/** Wall-hung TV over a walnut console (attached to a wall; faces +z). */
export function MediaConsole(props) {
  return (
    <group {...props}>
      <M g={g.box(1.8, 0.4, 0.42)} m={mat.walnut()} p={[0, 0.42, 0.21]} />
      {[-0.6, 0, 0.6].map((x) => (
        <M key={x} g={g.box(0.56, 0.005, 0.005)} m={mat.paint('#2a1a10')} p={[x, 0.5, 0.425]} cast={false} />
      ))}
      <M g={g.box(1.82, 0.02, 0.44)} m={mat.marble()} p={[0, 0.63, 0.21]} />
      <M g={g.box(1.46, 0.84, 0.03)} m={mat.blackMetal()} p={[0, 1.55, 0.03]} />
      <M g={g.plane(1.42, 0.8)} m={mat.blackGlass()} p={[0, 1.55, 0.046]} cast={false} />
    </group>
  )
}
