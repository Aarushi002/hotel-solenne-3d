import { useMemo, useRef, useContext } from 'react'
import { useFrame } from '@react-three/fiber'
import { Stars, Html } from '@react-three/drei'
import * as THREE from 'three'
import { M, useTod, SceneCtx } from '../core'
import { mat } from '../materials'
import { tex, rep, mulberry32 } from '../textures'
import * as g from '../geo'
import { useStore } from '../../store'

// ── building dimensions ──
const POD = { w: 40, d: 24, h: 8 } // podium
const TW = { w: 24, d: 16 } // tower footprint
const FLOORS = 9
const FH = 3.5
const TOP = POD.h + FLOORS * FH // 39.5
const BAY = 3

const SKY = {
  day: { top: '#3f78bd', mid: '#8fb9e0', horizon: '#dbe8f1', ground: '#c9d3d6', sun: '#fff6e0', glow: 0.35 },
  golden: { top: '#2f3f6e', mid: '#c98a78', horizon: '#ffc58f', ground: '#d6a27c', sun: '#ffdca6', glow: 1 },
  night: { top: '#02040b', mid: '#0a1226', horizon: '#1a2544', ground: '#10162a', sun: '#9fb2ff', glow: 0.08 },
}

/** Gradient sky dome with sun glow — fully art-directable, no HDR download. */
function SkyDome({ tod, sunDir }) {
  const c = SKY[tod]
  const uniforms = useMemo(
    () => ({
      top: { value: new THREE.Color(c.top) },
      mid: { value: new THREE.Color(c.mid) },
      horizon: { value: new THREE.Color(c.horizon) },
      ground: { value: new THREE.Color(c.ground) },
      sunCol: { value: new THREE.Color(c.sun) },
      sunDir: { value: sunDir.clone() },
      glow: { value: c.glow },
    }),
    [c, sunDir],
  )
  return (
    <mesh scale={1800} renderOrder={-1}>
      <sphereGeometry args={[1, 48, 24]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        fog={false}
        toneMapped={false}
        uniforms={uniforms}
        vertexShader={`varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
        fragmentShader={`uniform vec3 top; uniform vec3 mid; uniform vec3 horizon; uniform vec3 ground; uniform vec3 sunCol; uniform vec3 sunDir; uniform float glow; varying vec3 vDir;
          void main(){
            float h = vDir.y;
            vec3 col = h > 0.0 ? mix(horizon, mid, smoothstep(0.0, 0.18, h)) : mix(horizon, ground, smoothstep(0.0, 0.08, -h));
            col = h > 0.18 ? mix(mid, top, smoothstep(0.18, 0.75, h)) : col;
            float s = max(dot(normalize(vDir), normalize(sunDir)), 0.0);
            col += sunCol * (pow(s, 6.0) * 0.35 + pow(s, 60.0) * 0.6 + pow(s, 900.0) * 3.0) * glow;
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }`}
      />
    </mesh>
  )
}

const SUN = {
  day: { pos: [60, 90, 50], color: '#fff4e2', intensity: 3.2, hemi: 0.9, fog: '#d3e2ee', elevation: 50 },
  golden: { pos: [-90, 22, 70], color: '#ffb46e', intensity: 3.0, hemi: 0.55, fog: '#f0c79c', elevation: 8 },
  night: { pos: [-40, 70, -30], color: '#8ea6ff', intensity: 0.35, hemi: 0.16, fog: '#141c33', elevation: -10 },
}

/** Instanced window panels + night glow planes for one facade. */
function Windows({ list, glowFrac, night }) {
  const glass = useRef()
  const glow = useRef()
  const lit = useMemo(() => {
    const r = mulberry32(42)
    return list.filter(() => r() < glowFrac)
  }, [list, glowFrac])
  const cols = useMemo(() => {
    const r = mulberry32(7)
    return lit.map(() => new THREE.Color().setHSL(0.09 + r() * 0.03, 0.75, 0.55 + r() * 0.2).multiplyScalar(1.6 + r() * 1.2))
  }, [lit])
  const fill = (mesh, items, colors) => {
    if (!mesh) return
    const m4 = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const s = new THREE.Vector3()
    items.forEach((w, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), w.rot)
      s.set(w.w, w.h, 1)
      m4.compose(new THREE.Vector3(...w.p), q, s)
      mesh.setMatrixAt(i, m4)
      if (colors) mesh.setColorAt(i, colors[i])
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
  return (
    <>
      <instancedMesh ref={(m) => fill(m, list)} args={[g.plane(1, 1), mat.facadeGlass(), list.length]} receiveShadow />
      {night !== 'day' && lit.length > 0 && (
        <instancedMesh
          key={night}
          ref={(m) => {
            glow.current = m
            fill(m, lit.map((w) => ({ ...w, p: [w.p[0] + Math.sin(w.rot) * 0.02, w.p[1], w.p[2] + Math.cos(w.rot) * 0.02] })), cols)
          }}
          args={[g.plane(1, 1), glowInstMat(night), lit.length]}
        />
      )}
    </>
  )
}

const _glowMats = {}
function glowInstMat(tod) {
  if (!_glowMats[tod])
    _glowMats[tod] = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1, 1, 1).multiplyScalar(tod === 'night' ? 1 : 0.4),
      toneMapped: false,
    })
  return _glowMats[tod]
}

function useFacadeWindows() {
  return useMemo(() => {
    const front = []
    const back = []
    const sides = []
    for (let f = 0; f < FLOORS; f++) {
      const y = POD.h + f * FH + FH / 2 + 0.1
      for (let b = 0; b < TW.w / BAY; b++) {
        const x = -TW.w / 2 + BAY / 2 + b * BAY
        front.push({ p: [x, y, TW.d / 2 + 0.01], rot: 0, w: BAY - 0.25, h: FH - 0.55 })
        back.push({ p: [x, y, -TW.d / 2 - 0.01], rot: Math.PI, w: BAY - 0.25, h: FH - 0.55 })
      }
      for (let b = 0; b < 4; b++) {
        const z = -TW.d / 2 + 2 + b * 4
        sides.push({ p: [TW.w / 2 + 0.01, y, z], rot: Math.PI / 2, w: 1.4, h: FH - 0.8 })
        sides.push({ p: [-TW.w / 2 - 0.01, y, z], rot: -Math.PI / 2, w: 1.4, h: FH - 0.8 })
      }
    }
    return [...front, ...back, ...sides]
  }, [])
}

function Tower({ tod }) {
  const wins = useFacadeWindows()
  const white = mat.paint('#ece6da', 0.55)
  const stone = mat.travertine(3, 6)
  const fins = useMemo(() => Array.from({ length: TW.w / BAY + 1 }, (_, i) => -TW.w / 2 + i * BAY), [])
  return (
    <group>
      {/* core */}
      <M g={g.box(TW.w - 0.2, FLOORS * FH, TW.d - 0.2)} m={mat.paint('#2b2a28', 0.8)} p={[0, POD.h + (FLOORS * FH) / 2, 0]} />
      {/* stone side walls */}
      <M g={g.box(0.6, FLOORS * FH, TW.d)} m={stone} p={[TW.w / 2 - 0.3, POD.h + (FLOORS * FH) / 2, 0]} />
      <M g={g.box(0.6, FLOORS * FH, TW.d)} m={stone} p={[-TW.w / 2 + 0.3, POD.h + (FLOORS * FH) / 2, 0]} />
      <Windows list={wins} glowFrac={tod === 'night' ? 0.62 : 0.22} night={tod} />
      {Array.from({ length: FLOORS + 1 }, (_, f) => {
        const y = POD.h + f * FH
        return (
          <group key={f}>
            <M g={g.box(TW.w + 0.4, 0.4, TW.d + 0.4)} m={white} p={[0, y, 0]} />
            {f < FLOORS && f > 0 && (
              <>
                <M g={g.box(TW.w, 0.22, 2.0)} m={white} p={[0, y + 0.09, TW.d / 2 + 1.0]} />
                <M g={g.box(TW.w, 1.05, 0.04)} m={mat.glass(0.28, '#b9cfd8')} p={[0, y + 0.72, TW.d / 2 + 1.98]} cast={false} />
                <M g={g.box(TW.w, 0.05, 0.08)} m={mat.bronze()} p={[0, y + 1.26, TW.d / 2 + 1.98]} />
              </>
            )}
          </group>
        )
      })}
      {/* bronze fins */}
      {fins.map((x) => (
        <M key={x} g={g.box(0.22, FLOORS * FH, 2.2)} m={mat.bronze()} p={[x, POD.h + (FLOORS * FH) / 2, TW.d / 2 + 1.1]} />
      ))}
      {/* crown: sky lounge */}
      <M g={g.box(TW.w - 4, 4, TW.d - 4)} m={mat.facadeGlass()} p={[0, TOP + 2, 0]} />
      {tod !== 'day' && <M g={g.box(TW.w - 4.2, 3.4, TW.d - 4.2)} m={mat.glow('#ffcf8e', tod === 'night' ? 1.6 : 0.8)} p={[0, TOP + 2, 0]} cast={false} />}
      <M g={g.box(TW.w + 1, 0.5, TW.d + 1)} m={white} p={[0, TOP + 4.25, 0]} />
      {Array.from({ length: 13 }, (_, i) => (
        <M key={i} g={g.box(0.18, 0.3, TW.d + 1)} m={mat.bronze()} p={[-TW.w / 2 + i * 2, TOP + 4.65, 0]} />
      ))}
      <M g={g.box(TW.w, 1.1, 0.05)} m={mat.glass(0.3, '#b9cfd8')} p={[0, TOP + 0.75, TW.d / 2 - 0.1]} cast={false} />
    </group>
  )
}

function Podium({ tod }) {
  const stone = mat.travertine(4, 1.5)
  const signMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: tex.sign('SOLENNE'),
        transparent: true,
        color: new THREE.Color(1, 1, 1).multiplyScalar(tod === 'night' ? 2.2 : 1.1),
        toneMapped: false,
      }),
    [tod],
  )
  const mullions = useMemo(() => Array.from({ length: 15 }, (_, i) => -14 + i * 2), [])
  return (
    <group>
      {/* stone wings */}
      <M g={g.box(6, POD.h, POD.d)} m={stone} p={[-POD.w / 2 + 3, POD.h / 2, 0]} />
      <M g={g.box(6, POD.h, POD.d)} m={stone} p={[POD.w / 2 - 3, POD.h / 2, 0]} />
      <M g={g.box(POD.w - 12, POD.h, POD.d - 4)} m={stone} p={[0, POD.h / 2, -2]} />
      {/* slot windows on wings */}
      {[-1, 1].map((s) =>
        [2.6, 5.8].map((y) => (
          <M key={s + '' + y} g={g.box(0.1, 1.2, POD.d - 3)} m={mat.facadeGlass()} p={[s * (POD.w / 2 + 0.01), y, 0]} />
        )),
      )}
      {/* glass lobby */}
      <M g={g.box(POD.w - 12, 7.4, 0.1)} m={mat.facadeGlass()} p={[0, 3.7, POD.d / 2 - 0.05]} />
      <M g={g.box(POD.w - 12.4, 7.0, 0.05)} m={mat.glow('#ffd9a6', tod === 'day' ? 0.5 : tod === 'golden' ? 1.0 : 1.8)} p={[0, 3.6, POD.d / 2 - 1.2]} cast={false} />
      {mullions.map((x) => (
        <M key={x} g={g.box(0.14, 7.4, 0.3)} m={mat.bronze()} p={[x, 3.7, POD.d / 2]} />
      ))}
      <M g={g.box(POD.w - 12, 0.25, 0.4)} m={mat.bronze()} p={[0, 4.2, POD.d / 2]} />
      {/* fascia + signage */}
      <M g={g.box(POD.w + 0.4, 0.9, POD.d + 0.4)} m={mat.paint('#ece6da', 0.55)} p={[0, POD.h - 0.2, 0]} />
      <mesh geometry={g.plane(12, 2.25)} material={signMat} position={[0, POD.h - 0.25, POD.d / 2 + 0.22]} />
      {/* revolving door */}
      <M g={g.cyl(1.6, 1.6, 3, 32)} m={mat.glass(0.25, '#d8e6ea')} p={[0, 1.5, POD.d / 2 + 0.8]} cast={false} />
      <M g={g.cyl(1.7, 1.7, 0.3, 32)} m={mat.bronze()} p={[0, 3.1, POD.d / 2 + 0.8]} />
      {/* canopy */}
      <M g={g.box(12, 0.45, 8)} m={mat.paint('#ece6da', 0.5)} p={[0, 5.2, POD.d / 2 + 4]} />
      <M g={g.box(12.1, 0.12, 8.1)} m={mat.bronze()} p={[0, 5.48, POD.d / 2 + 4]} />
      {[-4.5, 4.5].map((x) => (
        <M key={x} g={g.cyl(0.18, 0.18, 5, 16)} m={mat.bronze()} p={[x, 2.5, POD.d / 2 + 7.4]} />
      ))}
      {tod !== 'day' &&
        [-4, -1.3, 1.3, 4].map((x) =>
          [1.5, 4, 6.5].map((z) => (
            <M key={x + '' + z} g={g.cyl(0.15, 0.15, 0.02, 12)} m={mat.glow('#fff0d0', 4)} p={[x, 4.97, POD.d / 2 + z]} cast={false} />
          )),
        )}
      {/* podium roof terrace (right wing): infinity pool */}
      <M g={g.box(5, 0.5, 14)} m={mat.water()} p={[POD.w / 2 - 3, POD.h + 0.05, 1]} />
      <M g={g.box(5.4, 1.0, 0.05)} m={mat.glass(0.3)} p={[POD.w / 2 - 3, POD.h + 0.6, 8.1]} cast={false} />
      {/* planters on podium roof */}
      {[-14, -10, 10].map((x) => (
        <M key={x} g={g.rbox(3, 0.8, 1.2, 0.1)} m={mat.leaf('#4b6b3a')} p={[x, POD.h + 0.4, POD.d / 2 - 1.2]} />
      ))}
    </group>
  )
}

/** Instanced palm trees: trunks + fronds in two draw calls. */
function Palms({ spots }) {
  const trunk = useMemo(
    () => g.tube('palmtrunk', [[0, 0, 0], [0.2, 3, 0.1], [0.6, 6, 0.2], [1.1, 8.6, 0.3]], 0.24, 24, 10),
    [],
  )
  const fronds = useMemo(() => {
    const out = []
    const r = mulberry32(11)
    spots.forEach(([x, z, s, rot]) => {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + r() * 0.3
        out.push({ p: [x + 1.1 * s * Math.cos(rot), 8.6 * s, z - 1.1 * s * Math.sin(rot) * 0 + 0.3 * s], a, tilt: -0.25 - r() * 0.5, s })
      }
    })
    return out
  }, [spots])
  const setTrunks = (mesh) => {
    if (!mesh) return
    const m4 = new THREE.Matrix4()
    spots.forEach(([x, z, s, rot], i) => {
      m4.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot), new THREE.Vector3(s, s, s))
      mesh.setMatrixAt(i, m4)
    })
    mesh.instanceMatrix.needsUpdate = true
  }
  const setFronds = (mesh) => {
    if (!mesh) return
    const m4 = new THREE.Matrix4()
    let i = 0
    spots.forEach(([x, z, s, rot]) => {
      // crown position follows the trunk curve (rotated)
      const top = new THREE.Vector3(1.1, 8.6, 0.3).multiplyScalar(s).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot)
      for (let k = 0; k < 9; k++, i++) {
        const f = fronds[i]
        const e = new THREE.Euler(f.tilt, f.a, 0, 'YXZ')
        m4.compose(new THREE.Vector3(x + top.x, top.y, z + top.z), new THREE.Quaternion().setFromEuler(e), new THREE.Vector3(s, s, s))
        mesh.setMatrixAt(i, m4)
      }
    })
    mesh.instanceMatrix.needsUpdate = true
  }
  return (
    <>
      <instancedMesh ref={setTrunks} args={[trunk, mat.paint('#8a7660', 0.95), spots.length]} castShadow receiveShadow />
      <instancedMesh ref={setFronds} args={[g.frond(), mat.leaf('#4f7a3a'), fronds.length]} castShadow />
    </>
  )
}

function Lounger({ p, r = 0 }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <M g={g.box(0.8, 0.3, 2)} m={mat.oak()} p={[0, 0.2, 0]} />
      <M g={g.rbox(0.75, 0.12, 1.5, 0.05)} m={mat.fabric('#f1ece2')} p={[0, 0.41, 0.2]} />
      <M g={g.rbox(0.75, 0.1, 0.7, 0.04)} m={mat.fabric('#f1ece2')} p={[0, 0.6, -0.75]} r={[0.6, 0, 0]} />
    </group>
  )
}

function Umbrella({ p }) {
  return (
    <group position={p}>
      <M g={g.cyl(0.05, 0.05, 2.6, 8)} m={mat.oak()} p={[0, 1.3, 0]} />
      <M g={g.cyl(0.05, 1.6, 0.5, 16, true)} m={mat.drape('#efe6d6')} p={[0, 2.6, 0]} />
    </group>
  )
}

function LampPost({ p, tod }) {
  return (
    <group position={p}>
      <M g={g.cyl(0.08, 0.1, 4, 10)} m={mat.bronze()} p={[0, 2, 0]} />
      <M g={g.cyl(0.25, 0.25, 0.35, 16)} m={tod === 'day' ? mat.paint('#f1ece2') : mat.glow('#ffdca8', 4)} p={[0, 4.1, 0]} cast={false} />
    </group>
  )
}

function Fountain() {
  const jets = useRef([])
  useFrame(({ clock }) => {
    jets.current.forEach((j, i) => j && (j.scale.y = 0.85 + Math.sin(clock.elapsedTime * 2 + i) * 0.15))
  })
  return (
    <group position={[0, 0, 32]}>
      <M g={g.cyl(4.2, 4.4, 0.6, 48)} m={mat.travertine(2)} p={[0, 0.3, 0]} />
      <M g={g.cyl(3.9, 3.9, 0.05, 48)} m={mat.water()} p={[0, 0.55, 0]} />
      <M g={g.cyl(1.2, 1.5, 1.2, 32)} m={mat.travertine(1)} p={[0, 0.9, 0]} />
      <M g={g.cyl(1.0, 1.0, 0.05, 32)} m={mat.water()} p={[0, 1.52, 0]} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <mesh key={i} ref={(el) => (jets.current[i] = el)} position={[Math.cos(a) * 2.6, 0.55, Math.sin(a) * 2.6]}>
            <cylinderGeometry args={[0.02, 0.07, 1.6, 8, 1, true]} />
            <meshStandardMaterial color="#e8f6ff" transparent opacity={0.5} roughness={0.1} depthWrite={false} />
          </mesh>
        )
      })}
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.03, 0.12, 2, 8, 1, true]} />
        <meshStandardMaterial color="#e8f6ff" transparent opacity={0.55} roughness={0.1} depthWrite={false} />
      </mesh>
    </group>
  )
}

function Grounds({ tod }) {
  const grass = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(tex.grass(), 90), roughness: 1, color: '#a9b593' }), [])
  const paving = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(tex.paving(), 14, 9), roughness: 0.8 }), [])
  const asphalt = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(tex.asphalt(), 20), roughness: 0.9, color: '#9a9a9a' }), [])
  const palms = useMemo(
    () => [
      [-24, 18, 1, 0.3],
      [-28, 6, 1.1, 1.2],
      [-30, -6, 0.95, 2.2],
      [24, 18, 1.05, 2.9],
      [28, 6, 0.9, 4.0],
      [30, -8, 1.1, 5.1],
      [-12, 40, 1, 0.8],
      [12, 40, 1.05, 2.4],
      [-46, 14, 1.0, 3.4],
      [-48, -10, 1.15, 0.2],
      [-34, 26, 0.9, 1.7],
      [44, 22, 1.1, 2.0],
      [40, -16, 0.95, 4.4],
      [-8, 22, 0.9, 5.5],
      [8, 22, 0.95, 1.1],
    ],
    [],
  )
  return (
    <group>
      <mesh geometry={g.circle(420, 64)} material={grass} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      {/* forecourt */}
      <M g={g.box(60, 0.1, 22)} m={paving} p={[0, 0.05, POD.d / 2 + 11]} cast={false} />
      <M g={g.box(POD.w + 6, 0.1, POD.d + 6)} m={paving} p={[0, 0.05, 0]} cast={false} />
      <mesh geometry={g.ring(6.5, 11.5, 64)} material={asphalt} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.11, 32]} receiveShadow />
      <M g={g.box(9, 0.1, 160)} m={asphalt} p={[0, 0.1, 43 + 80]} cast={false} />
      <Fountain />
      {/* resort pool (left) */}
      <group position={[-40, 0, 4]}>
        <M g={g.box(16, 0.3, 26)} m={paving} p={[0, 0.15, 0]} />
        <M g={g.box(10, 0.1, 20)} m={mat.water()} p={[0, 0.27, 0]} />
        <M g={g.box(10.4, 0.32, 0.2)} m={mat.travertine(1)} p={[0, 0.16, 10.1]} />
        {[-6, -2, 2, 6].map((z) => (
          <Lounger key={z} p={[6.8, 0.3, z]} r={Math.PI} />
        ))}
        <Umbrella p={[6.8, 0.3, -4]} />
        <Umbrella p={[6.8, 0.3, 4]} />
      </group>
      {/* hedges */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <M g={g.rbox(10, 1.1, 1.2, 0.4)} m={mat.leaf('#3f5f34')} p={[s * 20, 0.55, POD.d / 2 + 18]} />
          <M g={g.rbox(1.2, 1.1, 14, 0.4)} m={mat.leaf('#3f5f34')} p={[s * 25.5, 0.55, POD.d / 2 + 10]} />
        </group>
      ))}
      {[-8, 8].map((x) => [48, 62, 76].map((z) => <LampPost key={x + '' + z} p={[x, 0, z]} tod={tod} />))}
      <Palms spots={palms} />
    </group>
  )
}

const HOTSPOTS = [
  { label: 'Grand Suites', sub: 'Step inside', pos: [5, 26, TW.d / 2 + 3], go: ['bedroom'] },
  { label: 'Sky Lounge', sub: 'Living spaces', pos: [0, TOP + 6, 0], go: ['living'] },
  { label: 'Residence Kitchens', sub: 'Chef-grade', pos: [-TW.w / 2 - 1, 18, 0], go: ['kitchen'] },
  { label: 'Arrival Court', sub: 'Lobby & canopy', pos: [0, 7, POD.d / 2 + 8], go: ['exterior', 'entrance'] },
  { label: 'Resort Pool', sub: 'Garden level', pos: [-40, 4, 4], go: ['exterior', 'pool'] },
]

function Hotspots() {
  const ctx = useContext(SceneCtx)
  const goTo = useStore((s) => s.goTo)
  const explore = useStore((s) => s.explore)
  const inspect = useStore((s) => s.inspect)
  if (!ctx.interactive || inspect) return null
  return HOTSPOTS.map((h) => (
    <Html key={h.label} position={h.pos} center zIndexRange={[15, 0]} className={'hotspot-wrap' + (explore ? ' on' : '')}>
      <button className="hotspot" onClick={() => goTo(...h.go)}>
        <span className="pulse" />
        <span className="hs-text">
          <b>{h.label}</b>
          <i>{h.sub}</i>
        </span>
      </button>
    </Html>
  ))
}

export default function Exterior() {
  const tod = useTod()
  const s = SUN[tod]
  const sunDir = useMemo(() => new THREE.Vector3(...s.pos).normalize(), [s])
  return (
    <group>
      <SkyDome tod={tod} sunDir={sunDir} />
      {tod === 'night' && <Stars radius={600} depth={120} count={3000} factor={9} fade speed={0.4} />}
      <fog attach="fog" args={[s.fog, 140, 520]} />
      <hemisphereLight args={[tod === 'night' ? '#3a4a7a' : '#dce8f5', '#6b5a44', s.hemi]} />
      <directionalLight
        position={s.pos}
        intensity={s.intensity}
        color={s.color}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={70}
        shadow-camera-bottom={-70}
        shadow-camera-near={10}
        shadow-camera-far={300}
        shadow-bias={-0.0006}
        shadow-normalBias={0.06}
      />
      {tod === 'night' && (
        <>
          <spotLight position={[0, 4.8, POD.d / 2 + 4]} angle={1.1} penumbra={0.8} intensity={60} distance={18} color="#ffd7a0" />
          <pointLight position={[0, 6, POD.d / 2 + 2]} intensity={40} distance={30} color="#ffcf8f" />
          <pointLight position={[-40, 3, 4]} intensity={30} distance={25} color="#7fd6ff" />
        </>
      )}
      <Tower tod={tod} />
      <Podium tod={tod} />
      <Grounds tod={tod} />
      <Hotspots />
    </group>
  )
}
