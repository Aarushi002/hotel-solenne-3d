import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { M, useTod } from './core'
import { mat } from './materials'
import { tex } from './textures'
import * as g from './geo'

const T = 0.14
const noRaycast = () => null
const _v = new THREE.Vector3()

/**
 * A wall that turns into a shadow-casting "ghost" when the camera is outside it,
 * giving a cinematic dollhouse cut-away that works from any angle.
 */
function Wall({ len, h, position, rotY, material, opening, tod, children, frame = 'bronze' }) {
  const ref = useRef()
  const hidden = useRef(false)
  const inward = useMemo(() => new THREE.Vector3(Math.sin(rotY), 0, Math.cos(rotY)), [rotY])
  const origin = useMemo(() => new THREE.Vector3(...position), [position])

  useFrame(({ camera }) => {
    const outside = _v.copy(camera.position).sub(origin).dot(inward) < 0.02
    if (outside === hidden.current || !ref.current) return
    hidden.current = outside
    ref.current.traverse((o) => {
      if (!o.isMesh) return
      if (outside) {
        o.userData.mat = o.material
        o.userData.ray = o.raycast
        o.material = mat.ghost()
        o.raycast = noRaycast
      } else if (o.userData.mat) {
        o.material = o.userData.mat
        o.raycast = o.userData.ray
      }
    })
  })

  const pieces = []
  if (!opening) pieces.push([0, h / 2, len, h])
  else {
    const { x, w, h: oh, y } = opening
    const l0 = -len / 2
    const l1 = x - w / 2
    const r0 = x + w / 2
    const r1 = len / 2
    if (l1 - l0 > 0.001) pieces.push([(l0 + l1) / 2, h / 2, l1 - l0, h])
    if (r1 - r0 > 0.001) pieces.push([(r0 + r1) / 2, h / 2, r1 - r0, h])
    if (y > 0.001) pieces.push([x, y / 2, w, y])
    if (h - y - oh > 0.001) pieces.push([x, y + oh + (h - y - oh) / 2, w, h - y - oh])
  }
  const viewMat = opening ? mat.basicTex('view' + tod, tex.view(tod)) : null
  const fm = frame === 'bronze' ? mat.bronze() : mat.blackMetal()

  return (
    <group ref={ref} position={position} rotation={[0, rotY, 0]}>
      {pieces.map(([px, py, pw, ph], i) => (
        <M key={i} g={g.box(pw, ph, T)} m={material} p={[px, py, 0]} />
      ))}
      {/* skirting board */}
      {(!opening || opening.y > 0.15) && (
        <M g={g.box(len - 0.02, 0.09, 0.015)} m={mat.paint('#f1ece3', 0.5)} p={[0, 0.045, T / 2 + 0.008]} cast={false} />
      )}
      {opening && (
        <group position={[opening.x, opening.y, 0]}>
          {/* frame */}
          <M g={g.box(opening.w, 0.05, T + 0.02)} m={fm} p={[0, 0.025, 0]} />
          <M g={g.box(opening.w, 0.05, T + 0.02)} m={fm} p={[0, opening.h - 0.025, 0]} />
          <M g={g.box(0.05, opening.h, T + 0.02)} m={fm} p={[-opening.w / 2 + 0.025, opening.h / 2, 0]} />
          <M g={g.box(0.05, opening.h, T + 0.02)} m={fm} p={[opening.w / 2 - 0.025, opening.h / 2, 0]} />
          {opening.w > 2 && <M g={g.box(0.04, opening.h, 0.06)} m={fm} p={[0, opening.h / 2, 0]} />}
          <M g={g.plane(opening.w, opening.h)} m={mat.glass(0.1)} p={[0, opening.h / 2, 0]} cast={false} recv={false} />
          {/* view beyond the glass */}
          <M
            g={g.plane(opening.w * 4.2, opening.h * 3.2)}
            m={viewMat}
            p={[0, opening.h / 2 + 0.4, -6]}
            cast={false}
            recv={false}
          />
        </group>
      )}
      <group position={[0, 0, T / 2]}>{children}</group>
    </group>
  )
}

function Ceiling({ w, d, h, material }) {
  const ref = useRef()
  const hidden = useRef(false)
  useFrame(({ camera }) => {
    const out = camera.position.y > h - 0.05
    if (out === hidden.current || !ref.current) return
    hidden.current = out
    ref.current.material = out ? mat.ghost() : material
  })
  return <M ref={ref} g={g.box(w + 2 * T, 0.08, d + 2 * T)} m={material} p={[0, h + 0.04, 0]} />
}

/**
 * Generic room shell. walls: { back, front, left, right } each { opening?, children?, material? }
 */
export function RoomShell({ w, d, h, floor, wall, ceiling, walls = {} }) {
  const tod = useTod()
  const defs = [
    ['back', [0, 0, -d / 2 - T / 2], 0, w + 2 * T],
    ['front', [0, 0, d / 2 + T / 2], Math.PI, w + 2 * T],
    ['left', [-w / 2 - T / 2, 0, 0], Math.PI / 2, d],
    ['right', [w / 2 + T / 2, 0, 0], -Math.PI / 2, d],
  ]
  return (
    <group>
      <M g={g.box(w + 2 * T, 0.1, d + 2 * T)} m={floor} p={[0, -0.05, 0]} />
      <M g={g.box(w + 2 * T + 0.02, 0.22, d + 2 * T + 0.02)} m={mat.paint('#1a1816', 0.8)} p={[0, -0.21, 0]} />
      <Ceiling w={w} d={d} h={h} material={ceiling || mat.plaster('#f3efe8')} />
      {defs.map(([key, pos, rot, len]) => {
        const cfg = walls[key] || {}
        return (
          <Wall
            key={key}
            len={len}
            h={h}
            position={pos}
            rotY={rot}
            material={cfg.material || wall}
            opening={cfg.opening}
            tod={tod}
          >
            {cfg.children}
          </Wall>
        )
      })}
    </group>
  )
}

/** Time-of-day lighting rig for interiors. sun = direction the light comes from. */
export function InteriorLights({ sun = [8, 6, 3] }) {
  const tod = useTod()
  const cfg = {
    day: { hemi: [0.85, '#e6eef6', '#8f7a62'], sun: [3.2, '#fff1dc'], amb: 0.15 },
    golden: { hemi: [0.5, '#ffd9b5', '#6d5a48'], sun: [2.8, '#ffae66'], amb: 0.1 },
    night: { hemi: [0.14, '#53648f', '#2a2420'], sun: [0.35, '#9fb2ff'], amb: 0.06 },
  }[tod]
  const sunPos = tod === 'golden' ? [sun[0], sun[1] * 0.45, sun[2]] : sun
  return (
    <>
      <hemisphereLight args={[cfg.hemi[1], cfg.hemi[2], cfg.hemi[0]]} />
      <ambientLight intensity={cfg.amb} />
      <directionalLight
        position={sunPos}
        intensity={cfg.sun[0]}
        color={cfg.sun[1]}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={0.5}
        shadow-camera-far={40}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
    </>
  )
}
