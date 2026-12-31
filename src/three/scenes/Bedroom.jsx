import { useMemo } from 'react'
import * as THREE from 'three'
import { Interactive, M, useTod } from '../core'
import { RoomShell, InteriorLights } from '../Room'
import { mat } from '../materials'
import * as g from '../geo'
import { Bed, Nightstand, Wardrobe, LoungeChair, SideTable, Bench, MediaConsole } from '../items/bedroom'
import { Plant, Rug, Art, Curtains } from '../items/common'

export const BEDROOM_VARIANTS = {
  suite: { wall: '#ebe4d8', head: '#cdbda6', accent: '#a65a3c', rug: ['#dcd2c2', '#a88b5d'], art: ['#ece3d3', '#b5643f', '#c8a46a', '#2e3a3a'], drape: '#b9ab95', floor: ['#b8956b', '#8a6a48'] },
  deluxe: { wall: '#e7e5dc', head: '#d9d1c3', accent: '#6f7d63', rug: ['#e2ddd0', '#8d9a7c'], art: ['#eae6da', '#6f7d63', '#c8a46a', '#38402f'], drape: '#c3c0ae', floor: ['#c9a982', '#9a7b58'] },
  premier: { wall: '#e4e5e3', head: '#c9c6c0', accent: '#4b5d73', rug: ['#d9d8d3', '#4b5d73'], art: ['#e6e6e2', '#4b5d73', '#c8a46a', '#1f2a38'], drape: '#a9adb3', floor: ['#b39572', '#82664a'] },
  penthouse: { wall: '#d8d0c3', head: '#2c3a55', accent: '#c8a46a', rug: ['#1f2c44', '#c8a46a'], art: ['#1f2c44', '#c8a46a', '#e9dfcf', '#a65a3c'], drape: '#2c3a55', floor: ['#8a6448', '#5a3d2a'] },
}

const W = 7.5
const D = 6.5
const H = 3.2

function FlutedPanel({ width = 3.8, height = 3.2 }) {
  const xs = useMemo(() => Array.from({ length: Math.floor(width / 0.09) }, (_, i) => -width / 2 + 0.045 + i * 0.09), [width])
  const setup = (mesh) => {
    if (!mesh || mesh.userData.done) return
    mesh.userData.done = true
    const m4 = new THREE.Matrix4()
    xs.forEach((x, i) => {
      m4.makeTranslation(x, height / 2, 0.035)
      mesh.setMatrixAt(i, m4)
    })
    mesh.instanceMatrix.needsUpdate = true
  }
  return (
    <group>
      <M g={g.box(width, height, 0.02)} m={mat.paint('#2a1c12', 0.9)} p={[0, height / 2, 0.01]} />
      <instancedMesh ref={setup} args={[g.cyl(0.04, 0.04, height, 12), mat.walnut(), xs.length]} castShadow receiveShadow />
    </group>
  )
}

export default function Bedroom({ variant = 'suite' }) {
  const v = BEDROOM_VARIANTS[variant] || BEDROOM_VARIANTS.suite
  const tod = useTod()
  return (
    <group>
      <InteriorLights sun={[12, 7, -3]} />
      <RoomShell
        w={W}
        d={D}
        h={H}
        floor={mat.floor(2.2, v.floor[0], v.floor[1])}
        wall={mat.plaster(v.wall)}
        walls={{
          back: {
            children: (
              <>
                <FlutedPanel width={4.2} height={H} />
                <M g={g.box(0.5, 0.01, 0.06)} m={mat.glow('#ffd9a8', tod === 'day' ? 1 : 2.5)} p={[-1.55, 2.4, 0.08]} cast={false} />
                <M g={g.box(0.5, 0.01, 0.06)} m={mat.glow('#ffd9a8', tod === 'day' ? 1 : 2.5)} p={[1.55, 2.4, 0.08]} cast={false} />
              </>
            ),
          },
          right: {
            opening: { x: 0.4, w: 3.6, h: 2.5, y: 0.25 },
            children: <Curtains width={3.6} height={2.85} drape={v.drape} position={[0.4, 0, 0.12]} />,
          },
          left: {
            children: <Art w={1.1} h={0.8} palette={v.art} position={[1.6, 1.65, 0.03]} />,
          },
          front: {
            children: (
              <>
                <MediaConsole position={[0, 0, 0]} />
                <Art w={0.7} h={0.9} palette={v.art} frame="walnut" position={[2.3, 1.55, 0.03]} />
              </>
            ),
          },
        }}
      />

      <Rug w={3.4} d={3.6} base={v.rug[0]} border={v.rug[1]} position={[0, 0, -1.4]} />

      <Interactive id="bed" label={[0, 1.95, -0.6]} position={[0, 0, -2.04]}>
        <Bed head={v.head} accent={v.accent} />
      </Interactive>
      <Interactive id="nightstand" label={[0, 1.2, 0]} position={[-1.62, 0, -2.86]}>
        <Nightstand glaze={v.accent === '#c8a46a' ? '#1f2c44' : '#d9cbb4'} />
      </Interactive>
      <Interactive id="lamp" label={[0, 1.3, 0]} position={[1.62, 0, -2.86]}>
        <Nightstand glaze={v.accent === '#c8a46a' ? '#1f2c44' : '#d9cbb4'} />
      </Interactive>

      <Bench color={v.accent} position={[0, 0, -0.5]} />

      <Interactive id="wardrobe" label={[0, 2.9, 0.4]} position={[-W / 2 + 0.32, 0, 1.55]} rotation={[0, Math.PI / 2, 0]}>
        <Wardrobe />
      </Interactive>

      <Interactive id="lounge" label={[0, 1.25, 0]} position={[2.55, 0, 1.55]} rotation={[0, -2.2, 0]}>
        <LoungeChair />
      </Interactive>
      <SideTable position={[3.15, 0, 0.75]} />
      <M g={g.cyl(0.05, 0.04, 0.12, 20)} m={mat.ceramic('#2b2a28')} p={[3.15, 0.59, 0.75]} />
      <Plant position={[3.2, 0, -2.85]} seed={4} />
      <Plant position={[-3.2, 0, -0.1]} scale={0.8} seed={9} pot="#d8cfc2" />
    </group>
  )
}
