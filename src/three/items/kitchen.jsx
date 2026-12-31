import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { M, useToggle, useTod } from '../core'
import { mat } from '../materials'
import * as g from '../geo'

const FRONT = '#2f3a35' // matte lacquer: deep green-charcoal
const front = () => mat.lacquer(FRONT)

function Handle({ p, vertical = false, len = 0.24 }) {
  return <M g={vertical ? g.box(0.014, len, 0.022) : g.box(len, 0.014, 0.022)} m={mat.brass()} p={p} />
}

/** Base cabinet module. Origin: back-centre at floor; faces +z. */
function BaseModule({ w, type, x }) {
  const D = 0.6
  const fz = D + 0.01
  const fronts = []
  if (type === 'door') {
    fronts.push(<M key="d" g={g.box(w - 0.006, 0.76, 0.02)} m={front()} p={[0, 0.48, fz]} />)
    fronts.push(<Handle key="h" vertical p={[w / 2 - 0.06, 0.72, fz + 0.02]} />)
  } else if (type === 'drawers' || type === 'cook') {
    ;[
      [0.16, 0.81],
      [0.26, 0.6],
      [0.32, 0.27],
    ].forEach(([h, y], i) => {
      fronts.push(<M key={i} g={g.box(w - 0.006, h - 0.006, 0.02)} m={front()} p={[0, y, fz]} />)
      fronts.push(<Handle key={'h' + i} len={Math.min(0.4, w * 0.5)} p={[0, y + h / 2 - 0.04, fz + 0.02]} />)
    })
  } else if (type === 'dw') {
    fronts.push(<M key="d" g={g.box(w - 0.006, 0.76, 0.02)} m={front()} p={[0, 0.48, fz]} />)
    fronts.push(<Handle key="h" len={0.4} p={[0, 0.8, fz + 0.02]} />)
  }
  return (
    <group position={[x, 0, 0]}>
      <M g={g.box(w, 0.1, D - 0.06)} m={mat.blackMetal()} p={[0, 0.05, (D - 0.06) / 2]} />
      <M g={g.box(w, 0.8, D)} m={mat.paint('#e8e2d8', 0.7)} p={[0, 0.5, D / 2]} />
      {fronts}
    </group>
  )
}

function UpperModule({ w, x, glass }) {
  const tod = useTod()
  const D = 0.36
  const H = 0.8
  return (
    <group position={[x, 1.52, 0]}>
      <M g={g.box(w, H, D)} m={mat.paint('#e8e2d8', 0.7)} p={[0, H / 2, D / 2]} />
      {glass ? (
        <>
          <M g={g.box(w - 0.02, H - 0.02, 0.005)} m={mat.glow('#fff1da', tod === 'day' ? 0.9 : 1.6)} p={[0, H / 2, 0.02]} cast={false} />
          <M g={g.box(w - 0.04, 0.015, D - 0.04)} m={mat.glass(0.3)} p={[0, H / 2, D / 2]} cast={false} />
          {[0.12, 0.52].map((y) => (
            <group key={y}>
              {[-0.15, 0, 0.15].map((px, i) => (
                <M key={px} g={g.cyl(0.075, 0.07, 0.12 + i * 0.04, 24)} m={mat.ceramic(i === 1 ? '#efe9df' : '#d8cdbb')} p={[px * (w / 0.6), y + 0.06 + i * 0.02, D / 2]} />
              ))}
            </group>
          ))}
          <M g={g.box(w - 0.006, 0.03, 0.02)} m={mat.bronze()} p={[0, 0.015, D + 0.01]} />
          <M g={g.box(w - 0.006, 0.03, 0.02)} m={mat.bronze()} p={[0, H - 0.015, D + 0.01]} />
          <M g={g.box(0.03, H, 0.02)} m={mat.bronze()} p={[-w / 2 + 0.015, H / 2, D + 0.01]} />
          <M g={g.box(0.03, H, 0.02)} m={mat.bronze()} p={[w / 2 - 0.015, H / 2, D + 0.01]} />
          <M g={g.plane(w - 0.06, H - 0.06)} m={mat.glass(0.15, '#e9e6dc')} p={[0, H / 2, D + 0.012]} cast={false} />
        </>
      ) : (
        <>
          <M g={g.box(w - 0.006, H - 0.006, 0.02)} m={front()} p={[0, H / 2, D + 0.01]} />
          <Handle vertical len={0.16} p={[w / 2 - 0.05, 0.12, D + 0.03]} />
        </>
      )}
      {/* under-cabinet LED */}
      <M g={g.box(w - 0.04, 0.01, 0.02)} m={mat.glow('#fff3dc', 2.5)} p={[0, -0.006, D - 0.06]} cast={false} />
    </group>
  )
}

/** Back run: base modules, marble worktop & splashback, uppers. Origin: back-left of run. */
export function BackRun({ modules, uppers }) {
  let acc = 0
  const placed = modules.map(([type, w]) => {
    const x = acc + w / 2
    acc += w
    return { type, w, x }
  })
  const L = acc
  return (
    <group>
      {placed.map((m, i) => (
        <BaseModule key={i} {...m} />
      ))}
      <M g={g.box(L + 0.02, 0.04, 0.64)} m={mat.marble(1)} p={[L / 2, 0.92, 0.32]} />
      <M g={g.box(L, 0.58, 0.02)} m={mat.marble(1)} p={[L / 2, 1.23, 0.01]} />
      {placed.map((m, i) =>
        uppers[i] ? <UpperModule key={i} w={m.w} x={m.x} glass={uppers[i] === 'glass'} /> : null,
      )}
    </group>
  )
}

/** Induction cooktop + chimney hood. Origin: back-centre on the worktop module. */
export function Cooktop({ ceiling = 3, ...props }) {
  const on = useToggle('cooktopOn')
  const zones = [
    [-0.28, 0.16, 0.1],
    [-0.28, 0.42, 0.08],
    [0, 0.3, 0.12],
    [0.28, 0.16, 0.08],
    [0.28, 0.42, 0.1],
  ]
  return (
    <group {...props}>
      <M g={g.box(0.88, 0.008, 0.52)} m={mat.blackGlass()} p={[0, 0.944, 0.3]} />
      {zones.map(([x, z, r], i) => (
        <M key={i} g={g.ring(r - 0.006, r, 48)} m={on ? mat.glow('#ff4a1c', 2.2) : mat.paint('#3a3a3c', 0.4)} p={[x, 0.949, z]} r={[-Math.PI / 2, 0, 0]} cast={false} />
      ))}
      {on && <pointLight position={[0, 1.05, 0.3]} intensity={0.6} distance={1.5} color="#ff6a3a" />}
      {/* pan */}
      <M g={g.cyl(0.13, 0.12, 0.07, 32)} m={mat.steel()} p={[0.28, 0.985, 0.42]} />
      <M g={g.box(0.22, 0.015, 0.03)} m={mat.blackMetal()} p={[0.5, 1.0, 0.42]} />
      {/* hood */}
      <M g={g.box(0.9, 0.06, 0.5)} m={mat.steel()} p={[0, 1.68, 0.27]} />
      <M g={g.box(0.9, 0.18, 0.04)} m={mat.steel()} p={[0, 1.79, 0.5]} r={[0.35, 0, 0]} />
      <M g={g.box(0.84, 0.006, 0.4)} m={mat.blackMetal()} p={[0, 1.648, 0.27]} />
      <M g={g.box(0.34, ceiling - 1.86, 0.3)} m={mat.steel()} p={[0, 1.86 + (ceiling - 1.86) / 2, 0.16]} />
      <M g={g.box(0.06, 0.006, 0.06)} m={mat.glow('#fff4e0', 3)} p={[-0.25, 1.646, 0.3]} cast={false} />
      <M g={g.box(0.06, 0.006, 0.06)} m={mat.glow('#fff4e0', 3)} p={[0.25, 1.646, 0.3]} cast={false} />
    </group>
  )
}

/** Tall unit: French-door fridge, oven tower and pantry. Origin: back-left at floor; faces +z. */
export function Fridge(props) {
  const open = useToggle('fridgeOpen')
  const L = useRef()
  const R = useRef()
  useFrame((_, dt) => {
    if (L.current) L.current.rotation.y = THREE.MathUtils.damp(L.current.rotation.y, open ? -1.7 : 0, 4, dt)
    if (R.current) R.current.rotation.y = THREE.MathUtils.damp(R.current.rotation.y, open ? 1.7 : 0, 4, dt)
  })
  const W = 0.92
  const H = 1.9
  const steel = mat.steel()
  const items = useMemo(
    () => [
      ['b', -0.3, 0.55, '#2d5a3a'],
      ['b', -0.22, 0.55, '#7a1f26'],
      ['b', -0.14, 0.55, '#e8d9b0'],
      ['c', 0.15, 0.55, '#f3eee4'],
      ['c', 0.27, 0.95, '#c75b39'],
      ['k', -0.2, 0.95, '#efe7d6'],
      ['k', 0.05, 1.35, '#88a36b'],
      ['c', -0.25, 1.35, '#e3b04b'],
      ['b', 0.28, 1.35, '#cfe0e6'],
    ],
    [],
  )
  return (
    <group {...props}>
      {/* housing */}
      <M g={g.box(W + 0.06, 2.6, 0.66)} m={front()} p={[W / 2, 1.3, 0.33]} />
      {/* cavity */}
      <M g={g.box(W - 0.04, H - 0.1, 0.02)} m={mat.paint('#f4f4f2', 0.4)} p={[W / 2, 0.08 + H / 2, 0.08]} />
      <M g={g.box(W - 0.04, H - 0.1, 0.6)} m={mat.paint('#f4f4f2', 0.4)} p={[W / 2, 0.08 + H / 2, 0.38]} visible={false} />
      <M g={g.box(0.02, H - 0.1, 0.6)} m={mat.paint('#f1f1ef', 0.4)} p={[0.04, 0.08 + H / 2, 0.38]} />
      <M g={g.box(0.02, H - 0.1, 0.6)} m={mat.paint('#f1f1ef', 0.4)} p={[W - 0.04, 0.08 + H / 2, 0.38]} />
      {[0.5, 0.9, 1.3].map((y) => (
        <M key={y} g={g.box(W - 0.08, 0.012, 0.52)} m={mat.glass(0.4, '#ffffff')} p={[W / 2, y, 0.38]} cast={false} />
      ))}
      <M g={g.box(W - 0.08, 0.3, 0.5)} m={mat.glass(0.35, '#ffffff')} p={[W / 2, 0.25, 0.38]} cast={false} />
      {items.map(([t, x, y, c], i) =>
        t === 'b' ? (
          <M key={i} g={g.cyl(0.035, 0.035, 0.3, 16)} m={mat.glass(0.85, c)} p={[W / 2 + x, y + 0.15, 0.34]} cast={false} />
        ) : t === 'c' ? (
          <M key={i} g={g.cyl(0.06, 0.06, 0.12, 20)} m={mat.ceramic(c)} p={[W / 2 + x, y + 0.06, 0.4]} />
        ) : (
          <M key={i} g={g.rbox(0.16, 0.18, 0.12, 0.02)} m={mat.paint(c, 0.6)} p={[W / 2 + x, y + 0.09, 0.4]} />
        ),
      )}
      <M g={g.box(W - 0.1, 0.012, 0.02)} m={mat.glow('#f3f7ff', open ? 3 : 0.4)} p={[W / 2, H - 0.06, 0.62]} cast={false} />
      {open && <pointLight position={[W / 2, 1.5, 0.5]} intensity={1.2} distance={2.5} color="#eef4ff" />}
      {/* doors */}
      <group ref={L} position={[0.02, 0, 0.68]}>
        <M g={g.box(W / 2 - 0.01, H, 0.05)} m={steel} p={[(W / 2 - 0.01) / 2, 0.06 + H / 2, 0]} />
        <M g={g.cyl(0.011, 0.011, 1.0, 12)} m={mat.chrome()} p={[W / 2 - 0.05, 1.1, 0.06]} />
        <M g={g.box(0.02, 0.06, 0.04)} m={mat.chrome()} p={[W / 2 - 0.05, 1.58, 0.035]} />
        <M g={g.box(0.02, 0.06, 0.04)} m={mat.chrome()} p={[W / 2 - 0.05, 0.62, 0.035]} />
      </group>
      <group ref={R} position={[W - 0.02, 0, 0.68]}>
        <M g={g.box(W / 2 - 0.01, H, 0.05)} m={steel} p={[-(W / 2 - 0.01) / 2, 0.06 + H / 2, 0]} />
        <M g={g.cyl(0.011, 0.011, 1.0, 12)} m={mat.chrome()} p={[-W / 2 + 0.05, 1.1, 0.06]} />
        <M g={g.box(0.02, 0.06, 0.04)} m={mat.chrome()} p={[-W / 2 + 0.05, 1.58, 0.035]} />
        <M g={g.box(0.02, 0.06, 0.04)} m={mat.chrome()} p={[-W / 2 + 0.05, 0.62, 0.035]} />
        <M g={g.box(0.16, 0.24, 0.006)} m={mat.blackGlass()} p={[-0.3, 1.35, 0.028]} cast={false} />
      </group>
      {/* cabinet above */}
      <M g={g.box(W - 0.006, 0.58, 0.02)} m={front()} p={[W / 2, 2.28, 0.67]} />
      <Handle len={0.3} p={[W / 2, 2.05, 0.69]} />
    </group>
  )
}

export function OvenTower(props) {
  const on = useToggle('ovenOn')
  const W = 0.62
  return (
    <group {...props}>
      <M g={g.box(W, 2.6, 0.62)} m={front()} p={[W / 2, 1.3, 0.31]} />
      {/* drawers below */}
      <M g={g.box(W - 0.006, 0.36, 0.02)} m={front()} p={[W / 2, 0.3, 0.63]} />
      <Handle len={0.3} p={[W / 2, 0.42, 0.65]} />
      <M g={g.box(W - 0.006, 0.3, 0.02)} m={front()} p={[W / 2, 0.64, 0.63]} />
      <Handle len={0.3} p={[W / 2, 0.73, 0.65]} />
      {/* oven */}
      <M g={g.box(W - 0.02, 0.6, 0.02)} m={mat.blackMetal()} p={[W / 2, 1.12, 0.63]} />
      <M g={g.plane(W - 0.12, 0.36)} m={on ? mat.glow('#ff8c3a', 1.4) : mat.paint('#0b0b0b', 0.5)} p={[W / 2, 1.08, 0.632]} cast={false} />
      <M g={g.plane(W - 0.08, 0.42)} m={mat.glass(on ? 0.35 : 0.75, '#141414')} p={[W / 2, 1.08, 0.645]} cast={false} />
      <M g={g.cyl(0.012, 0.012, W - 0.12, 12)} m={mat.steel()} p={[W / 2, 1.33, 0.68]} r={[0, 0, Math.PI / 2]} />
      <M g={g.box(W - 0.02, 0.05, 0.022)} m={mat.blackGlass()} p={[W / 2, 1.4, 0.632]} />
      <M g={g.box(0.08, 0.02, 0.005)} m={mat.glow(on ? '#ff9a4a' : '#7ad1ff', 2)} p={[W / 2, 1.4, 0.645]} cast={false} />
      {on && <pointLight position={[W / 2, 1.08, 0.9]} intensity={0.8} distance={2} color="#ff8c3a" />}
      {/* combi steam oven */}
      <M g={g.box(W - 0.02, 0.45, 0.02)} m={mat.blackMetal()} p={[W / 2, 1.68, 0.63]} />
      <M g={g.plane(W - 0.1, 0.3)} m={mat.blackGlass()} p={[W / 2, 1.66, 0.642]} cast={false} />
      <M g={g.cyl(0.012, 0.012, W - 0.12, 12)} m={mat.steel()} p={[W / 2, 1.86, 0.68]} r={[0, 0, Math.PI / 2]} />
      {/* top cabinet */}
      <M g={g.box(W - 0.006, 0.66, 0.02)} m={front()} p={[W / 2, 2.25, 0.63]} />
      <Handle vertical len={0.16} p={[W - 0.06, 2.0, 0.65]} />
    </group>
  )
}

export function Pantry({ w = 0.5, ...props }) {
  return (
    <group {...props}>
      <M g={g.box(w, 2.6, 0.62)} m={front()} p={[w / 2, 1.3, 0.31]} />
      <M g={g.box(w - 0.006, 2.44, 0.02)} m={front()} p={[w / 2, 1.3, 0.63]} />
      <Handle vertical len={0.5} p={[0.05, 1.1, 0.65]} />
    </group>
  )
}

/** Waterfall marble island with sink, gooseneck tap, fronts on -z side, seating overhang on +z. */
export function Island({ L = 2.8, ...props }) {
  const tap = useMemo(
    () => g.tube('tap', [[0, 0, 0], [0, 0.25, 0], [0, 0.36, 0.04], [0, 0.38, 0.12], [0, 0.32, 0.2], [0, 0.26, 0.2]], 0.014, 48, 12),
    [],
  )
  const D = 1.1
  return (
    <group {...props}>
      {/* carcass recessed on seating side */}
      <M g={g.box(L - 0.1, 0.1, 0.66)} m={mat.blackMetal()} p={[0, 0.05, -0.17]} />
      <M g={g.box(L - 0.1, 0.8, 0.7)} m={mat.paint('#e8e2d8', 0.7)} p={[0, 0.5, -0.15]} />
      <M g={g.box(L - 0.1, 0.8, 0.02)} m={mat.walnut(2)} p={[0, 0.5, 0.21]} />
      {/* fronts facing -z */}
      {[-1.0125, -0.3375, 0.3375, 1.0125].map((x, i) => (
        <group key={x}>
          <M g={g.box(0.669, 0.76, 0.02)} m={front()} p={[x, 0.48, -0.51]} />
          {i === 1 ? <Handle len={0.36} p={[x, 0.8, -0.53]} /> : <Handle vertical p={[x + (i % 2 ? -0.24 : 0.24), 0.72, -0.53]} />}
        </group>
      ))}
      {/* marble top + waterfall ends */}
      <M g={g.box(L, 0.05, D)} m={mat.marble(1)} p={[0, 0.925, 0]} />
      <M g={g.box(0.05, 0.9, D)} m={mat.marble(1)} p={[-L / 2 + 0.025, 0.45, 0]} />
      <M g={g.box(0.05, 0.9, D)} m={mat.marble(1)} p={[L / 2 - 0.025, 0.45, 0]} />
      {/* sink */}
      <M g={g.box(0.7, 0.006, 0.4)} m={mat.steel()} p={[-0.45, 0.952, -0.2]} />
      <M g={g.box(0.66, 0.006, 0.36)} m={mat.blackMetal()} p={[-0.45, 0.955, -0.2]} cast={false} />
      <group position={[-0.45, 0.95, -0.46]}>
        <M g={g.cyl(0.03, 0.035, 0.03, 20)} m={mat.brass()} />
        <M g={tap} m={mat.brass()} />
        <M g={g.cyl(0.008, 0.008, 0.08, 10)} m={mat.brass()} p={[0.06, 0.06, 0]} r={[0, 0, -0.9]} />
      </group>
      {/* styling: fruit bowl, board */}
      <group position={[0.55, 0.95, 0]}>
        <M g={g.halfSph(0.17)} m={mat.ceramic('#efe9df')} r={[Math.PI, 0, 0]} p={[0, 0.1, 0]} s={[1, 0.55, 1]} />
        {[
          [0, 0.1, 0, '#e0a43c'],
          [0.07, 0.11, 0.04, '#c5422f'],
          [-0.06, 0.11, 0.05, '#e0a43c'],
          [0.02, 0.14, -0.06, '#8fae45'],
          [-0.04, 0.16, -0.01, '#c5422f'],
        ].map(([x, y, z, c], i) => (
          <M key={i} g={g.sph(0.045, 16, 12)} m={mat.paint(c, 0.4)} p={[x, y, z]} />
        ))}
      </group>
      <M g={g.rbox(0.45, 0.025, 0.3, 0.01)} m={mat.oak()} p={[0.05, 0.963, 0.05]} r={[0, 0.2, 0]} />
    </group>
  )
}

export function Stool(props) {
  const ring = g.torus(0.17, 0.008, 8, 40)
  return (
    <group {...props}>
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4
        return <M key={i} g={g.cyl(0.01, 0.012, 0.66, 10)} m={mat.brass()} p={[Math.cos(a) * 0.17, 0.33, Math.sin(a) * 0.17]} r={[Math.sin(a) * -0.08, 0, Math.cos(a) * 0.08]} />
      })}
      <M g={ring} m={mat.brass()} p={[0, 0.25, 0]} r={[Math.PI / 2, 0, 0]} />
      <M g={g.pillow(0.42, 0.08, 0.4, 0.7)} m={mat.paint('#6b3f26', 0.45)} p={[0, 0.68, 0]} />
      <M g={g.rbox(0.38, 0.16, 0.04, 0.02)} m={mat.paint('#6b3f26', 0.45)} p={[0, 0.82, -0.2]} r={[-0.15, 0, 0]} />
    </group>
  )
}

export function Pendant({ drop = 1.2, ceiling = 3, ...props }) {
  const tod = useTod()
  return (
    <group {...props}>
      <M g={g.cyl(0.003, 0.003, drop, 6)} m={mat.blackMetal()} p={[0, ceiling - drop / 2, 0]} cast={false} />
      <M g={g.cyl(0.05, 0.05, 0.015, 24)} m={mat.brass()} p={[0, ceiling - 0.008, 0]} cast={false} />
      <M g={g.cyl(0.03, 0.04, 0.06, 20)} m={mat.brass()} p={[0, ceiling - drop, 0]} />
      <M g={g.sph(0.15, 32, 20)} m={mat.glass(0.35, '#f4e6cf')} p={[0, ceiling - drop - 0.16, 0]} cast={false} />
      <M g={g.sph(0.04, 16, 10)} m={mat.glow('#ffdcae', 4)} p={[0, ceiling - drop - 0.16, 0]} cast={false} />
      <pointLight position={[0, ceiling - drop - 0.25, 0]} intensity={tod === 'night' ? 2.6 : 0.8} distance={3.5} decay={2} color="#ffd4a0" />
    </group>
  )
}

export function CoffeeMachine(props) {
  const on = useToggle('coffeeOn')
  const steam = useRef([])
  useFrame(({ clock }) => {
    steam.current.forEach((m, i) => {
      if (!m) return
      const t = (clock.elapsedTime * 0.5 + i / 4) % 1
      m.position.y = 0.32 + t * 0.25
      m.scale.setScalar(on ? 0.5 + t : 0.0001)
      m.material.opacity = on ? (1 - t) * 0.3 : 0
    })
  })
  return (
    <group {...props}>
      <M g={g.rbox(0.36, 0.38, 0.36, 0.03)} m={mat.steel()} p={[0, 0.19, 0]} />
      <M g={g.box(0.37, 0.04, 0.37)} m={mat.walnut()} p={[0, 0.4, 0]} />
      <M g={g.box(0.26, 0.04, 0.04)} m={mat.blackMetal()} p={[0, 0.27, 0.2]} />
      <M g={g.cyl(0.035, 0.035, 0.05, 16)} m={mat.chrome()} p={[0, 0.23, 0.2]} />
      <M g={g.box(0.24, 0.015, 0.14)} m={mat.blackMetal()} p={[0, 0.05, 0.22]} />
      <M g={g.cyl(0.03, 0.025, 0.06, 16)} m={mat.ceramic('#ffffff')} p={[0, 0.09, 0.22]} />
      <M g={g.cyl(0.014, 0.014, 0.012, 12)} m={mat.glow(on ? '#7affb0' : '#444', on ? 3 : 1)} p={[0.12, 0.33, 0.181]} r={[Math.PI / 2, 0, 0]} cast={false} />
      <M g={g.cyl(0.05, 0.04, 0.12, 20)} m={mat.glass(0.4, '#3a2a1a')} p={[-0.1, 0.48, -0.05]} cast={false} />
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} ref={(el) => (steam.current[i] = el)} position={[0, 0.32, 0.22]}>
          <sphereGeometry args={[0.03, 10, 8]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

export function Kettle(props) {
  const body = useMemo(() => g.lathe('kettle', [[0, 0], [0.09, 0], [0.1, 0.05], [0.09, 0.17], [0.05, 0.22], [0, 0.22]]), [])
  return (
    <group {...props}>
      <M g={body} m={mat.paint('#e9e3d8', 0.35)} />
      <M g={g.torus(0.07, 0.01, 8, 24, Math.PI)} m={mat.brass()} p={[0, 0.22, 0]} />
      <M g={g.cyl(0.012, 0.02, 0.12, 10)} m={mat.paint('#e9e3d8', 0.35)} p={[0.11, 0.14, 0]} r={[0, 0, -0.9]} />
    </group>
  )
}

export function HerbPots(props) {
  return (
    <group {...props}>
      {[-0.14, 0, 0.14].map((x, i) => (
        <group key={x} position={[x, 0, 0]}>
          <M g={g.cyl(0.055, 0.045, 0.1, 20)} m={mat.ceramic('#c46a45')} p={[0, 0.05, 0]} />
          {Array.from({ length: 9 }, (_, j) => (
            <M key={j} g={g.sph(0.03, 8, 6)} m={mat.leaf(j % 2 ? '#4c7a3a' : '#5f8f45')} p={[Math.cos(j * 2.3) * 0.03, 0.12 + (j % 3) * 0.025, Math.sin(j * 2.3) * 0.03]} />
          ))}
        </group>
      ))}
    </group>
  )
}
