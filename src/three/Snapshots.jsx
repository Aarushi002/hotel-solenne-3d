import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useStore } from '../store'
import { SceneCtx } from './core'
import { SCENES } from './scenes'
import { StudioEnv } from './Experience'

// Every gallery / room-card image is rendered live from the 3D scenes — no stock photos.
export const SHOTS = [
  { key: 'room-deluxe', scene: 'bedroom', variant: 'deluxe', tod: 'day', pos: [3.3, 2.1, 3.3], target: [-0.4, 0.8, -1.7] },
  { key: 'room-premier', scene: 'bedroom', variant: 'premier', tod: 'golden', pos: [-2.4, 2.0, 2.9], target: [0.8, 0.8, -1.6] },
  { key: 'room-suite', scene: 'bedroom', variant: 'suite', tod: 'golden', pos: [6.4, 5.6, 6.8], target: [0, 0.6, -0.6] },
  { key: 'room-penthouse', scene: 'bedroom', variant: 'penthouse', tod: 'night', pos: [3.0, 1.9, 2.9], target: [-0.3, 0.9, -1.8] },
  { key: 'ext-golden', scene: 'exterior', tod: 'golden', view: 'overview', cat: 'Exterior', title: 'Golden hour on the bay' },
  { key: 'ext-night', scene: 'exterior', tod: 'night', pos: [-62, 22, 84], target: [0, 18, 0], cat: 'Exterior', title: 'The tower by night' },
  { key: 'ext-arrival', scene: 'exterior', tod: 'day', view: 'entrance', cat: 'Exterior', title: 'Arrival court & canopy' },
  { key: 'ext-pool', scene: 'exterior', tod: 'golden', view: 'pool', cat: 'Exterior', title: 'The garden pool' },
  { key: 'suite-eye', scene: 'bedroom', variant: 'suite', tod: 'night', view: 'eye', cat: 'Suites', title: 'Grand Suite, evening turndown' },
  { key: 'suite-wardrobe', scene: 'bedroom', variant: 'suite', tod: 'day', view: 'wardrobe', toggles: { wardrobeOpen: true }, cat: 'Suites', title: 'Walk-in walnut wardrobe' },
  { key: 'suite-window', scene: 'bedroom', variant: 'premier', tod: 'day', view: 'window', cat: 'Suites', title: 'Reading corner by the sea' },
  { key: 'living-overview', scene: 'living', tod: 'day', view: 'overview', cat: 'Living', title: 'The Living Lounge' },
  { key: 'living-fire', scene: 'living', tod: 'night', view: 'fireplace', cat: 'Living', title: 'Fireplace evenings' },
  { key: 'living-view', scene: 'living', tod: 'golden', view: 'view', cat: 'Living', title: 'Panoramic sea view' },
  { key: 'kitchen-overview', scene: 'kitchen', tod: 'day', view: 'overview', cat: 'Kitchen', title: 'Residence kitchen' },
  { key: 'kitchen-island', scene: 'kitchen', tod: 'night', view: 'island', toggles: { cooktopOn: true, ovenOn: true }, cat: 'Kitchen', title: 'Waterfall marble island' },
]

export const GALLERY = SHOTS.filter((s) => s.cat)

function poseOf(s) {
  if (s.pos) return { pos: s.pos, target: s.target }
  return SCENES[s.scene].views[s.view]
}

function Capturer({ onDone }) {
  const [i, setI] = useState(0)
  const setShot = useStore((s) => s.setShot)
  const { gl, camera, scene } = useThree()
  const frames = useRef(0)
  const shot = SHOTS[i]
  const Comp = SCENES[shot.scene].Component

  useEffect(() => {
    frames.current = 0
    const { pos, target } = poseOf(shot)
    camera.position.set(...pos)
    camera.lookAt(...target)
    camera.updateProjectionMatrix()
    scene.environmentIntensity = SCENES[shot.scene].env[shot.tod]
    gl.toneMappingExposure = shot.tod === 'night' ? 1.05 : shot.tod === 'golden' ? 0.95 : 1
  }, [i, shot, camera, scene, gl])

  useFrame(() => {
    frames.current++
    if (frames.current === 5) {
      gl.render(scene, camera)
      setShot(shot.key, gl.domElement.toDataURL('image/jpeg', 0.85))
      if (i + 1 < SHOTS.length) setTimeout(() => setI(i + 1), 60)
      else onDone()
    }
  })

  const bg = SCENES[shot.scene].bg
  return (
    <SceneCtx.Provider value={{ interactive: false, tod: shot.tod, toggles: shot.toggles || {} }}>
      <group dispose={null}>
        {bg && <color attach="background" args={[bg]} />}
        <StudioEnv tod={shot.tod} />
        <Comp key={shot.scene + (shot.variant || '')} variant={shot.variant} />
      </group>
    </SceneCtx.Provider>
  )
}

export default function Snapshots() {
  const ready = useStore((s) => s.ready)
  const [run, setRun] = useState(false)
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => setRun(true), 1800)
    return () => clearTimeout(t)
  }, [ready])
  if (!run || done) return null
  const small = window.innerWidth < 700
  const w = small ? 820 : 1280
  const h = Math.round(w * 0.625)
  return (
    <div style={{ position: 'fixed', left: -100000, top: 0, width: w, height: h, pointerEvents: 'none' }} aria-hidden>
      <Canvas
        shadows
        dpr={1}
        frameloop="always"
        camera={{ fov: 42, near: 0.1, far: 2000 }}
        gl={{ preserveDrawingBuffer: true, antialias: true, powerPreference: 'low-power' }}
      >
        <Capturer onDone={() => setDone(true)} />
      </Canvas>
    </div>
  )
}
