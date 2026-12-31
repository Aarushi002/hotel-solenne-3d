import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { CameraControls, CameraControlsImpl, Environment, Lightformer, PerformanceMonitor, Center } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import { useStore, camRef } from '../store'
import { SCENES } from './scenes'
import { M } from './core'
import { mat } from './materials'
import * as g from './geo'
import { Bed, Wardrobe, Nightstand, LoungeChair } from './items/bedroom'
import { Sofa, Armchair, CoffeeTable, MediaWall, ArcLamp } from './items/living'
import { Fridge, OvenTower, Cooktop, Island, Stool, CoffeeMachine } from './items/kitchen'
import { TableLamp } from './items/common'

const Y = new THREE.Vector3(0, 1, 0)
const isTouch = typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches

const INSPECT = {
  bed: () => <Bed />,
  wardrobe: () => <Wardrobe />,
  nightstand: () => <Nightstand />,
  lamp: () => <TableLamp />,
  lounge: () => <LoungeChair />,
  sofa: () => <Sofa />,
  armchair: () => <Armchair />,
  coffeeTable: () => <CoffeeTable />,
  fireplace: () => <MediaWall width={4.4} height={3.3} />,
  arcLamp: () => <ArcLamp position={[-0.9, 0, 0]} />,
  fridge: () => <Fridge />,
  oven: () => <OvenTower />,
  cooktop: () => (
    <group>
      <M g={g.box(1.2, 0.9, 0.6)} m={mat.lacquer('#2f3a35')} p={[0, 0.45, 0.3]} />
      <M g={g.box(1.24, 0.04, 0.64)} m={mat.marble()} p={[0, 0.92, 0.32]} />
      <M g={g.box(1.24, 1.2, 0.02)} m={mat.marble()} p={[0, 1.5, 0.01]} />
      <Cooktop ceiling={2.6} />
    </group>
  ),
  island: () => <Island />,
  stool: () => <Stool />,
  coffee: () => <CoffeeMachine />,
}

export const ENV_COLORS = {
  day: ['#bcd6ee', '#6f6253'],
  golden: ['#f0b68a', '#4f4035'],
  night: ['#1b2440', '#151210'],
}

function Env() {
  const tod = useStore((s) => s.tod)
  const scene = useStore((s) => s.scene)
  const inspect = useStore((s) => s.inspect)
  const three = useThree()
  const intensity = inspect ? 0.85 : SCENES[scene].env[tod]
  useEffect(() => {
    three.scene.environmentIntensity = intensity
    if (import.meta.env.DEV) Object.assign(window, { __three: three })
  }, [intensity, three])
  return <StudioEnv tod={inspect ? 'day' : tod} />
}

export function StudioEnv({ tod }) {
  const [sky, ground] = ENV_COLORS[tod]
  return (
    <Environment key={tod} resolution={256} frames={1}>
      <mesh scale={100}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshBasicMaterial color={sky} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, -10, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={200}>
        <planeGeometry />
        <meshBasicMaterial color={ground} />
      </mesh>
      <Lightformer form="rect" intensity={3} position={[0, 8, -10]} scale={[18, 6, 1]} color="#fff4e6" />
      <Lightformer form="rect" intensity={1.5} position={[-12, 3, 0]} rotation-y={Math.PI / 2} scale={[20, 2, 1]} color="#ffe7cf" />
      <Lightformer form="rect" intensity={1.5} position={[12, 3, 2]} rotation-y={-Math.PI / 2} scale={[20, 2, 1]} />
      <Lightformer form="ring" intensity={4} position={[6, 10, 8]} scale={5} color="#ffd8a8" />
    </Environment>
  )
}

function Rig() {
  const ref = useRef()
  const gl = useThree((s) => s.gl)
  const scene = useStore((s) => s.scene)
  const view = useStore((s) => s.view)
  const nonce = useStore((s) => s.viewNonce)
  const inspect = useStore((s) => s.inspect)
  const explore = useStore((s) => s.explore)
  const autoRotate = useStore((s) => s.autoRotate)
  const prev = useRef({ scene: null, inspect: null })
  const lastInteract = useRef(0)

  useEffect(() => {
    camRef.current = ref.current
    const c = ref.current
    c.smoothTime = 0.75
    c.draggingSmoothTime = 0.12
    c.dollyToCursor = true
    const onStart = () => {
      lastInteract.current = performance.now()
      if (!useStore.getState().explore) useStore.getState().setExplore(true)
    }
    c.addEventListener('controlstart', onStart)
    return () => {
      c.removeEventListener('controlstart', onStart)
      camRef.current = null
    }
  }, [])

  // input mapping: page scroll stays free until the user chooses to explore
  useEffect(() => {
    const c = ref.current
    const A = CameraControlsImpl.ACTION
    c.mouseButtons.wheel = explore ? A.DOLLY : A.NONE
    c.mouseButtons.left = isTouch && !explore ? A.NONE : A.ROTATE
    c.touches.one = explore ? A.TOUCH_ROTATE : A.NONE
    c.touches.two = explore ? A.TOUCH_DOLLY_TRUCK : A.NONE
    c.touches.three = explore ? A.TOUCH_TRUCK : A.NONE
    gl.domElement.style.touchAction = explore ? 'none' : 'pan-y'
  }, [explore, gl])

  useEffect(() => {
    const c = ref.current
    if (!c) return
    if (inspect) {
      prev.current = { scene, inspect }
      return
    }
    const cfg = SCENES[scene]
    const v = cfg.views[view] || cfg.views.overview
    Object.assign(c, cfg.limits)
    const changed = prev.current.scene !== scene || prev.current.inspect
    if (changed) {
      const t = new THREE.Vector3(...v.target)
      const off = new THREE.Vector3(...v.pos).sub(t).applyAxisAngle(Y, -0.55).multiplyScalar(1.25)
      off.y *= 1.15
      const ip = t.clone().add(off)
      c.setLookAt(ip.x, ip.y, ip.z, t.x, t.y, t.z, false)
    }
    c.setLookAt(...v.pos, ...v.target, true)
    prev.current = { scene, inspect: null }
  }, [scene, view, nonce, inspect])

  useFrame((_, dt) => {
    const c = ref.current
    if (!c || inspect || !autoRotate) return
    if (performance.now() - lastInteract.current < 5000) return
    if (scene === 'exterior' || !explore) c.rotate(Math.min(dt, 0.05) * (scene === 'exterior' ? 0.05 : 0.035), 0, true)
  })

  return <CameraControls ref={ref} makeDefault />
}

function Inspector({ id }) {
  const group = useRef()
  const nonce = useStore((s) => s.viewNonce)
  useEffect(() => {
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        const c = camRef.current
        if (!c || !group.current) return
        Object.assign(c, { minDistance: 0.4, maxDistance: 14, minPolarAngle: 0.05, maxPolarAngle: 1.62 })
        const box = new THREE.Box3().setFromObject(group.current)
        const ctr = box.getCenter(new THREE.Vector3())
        const size = box.getSize(new THREE.Vector3()).length()
        c.setLookAt(ctr.x + size * 1.4, ctr.y + size * 0.9, ctr.z + size * 1.8, ctr.x, ctr.y, ctr.z, false)
        c.setLookAt(ctr.x + size * 0.75, ctr.y + size * 0.35, ctr.z + size * 0.95, ctr.x, ctr.y, ctr.z, true)
      })
    })
    return () => cancelAnimationFrame(raf)
  }, [id, nonce])
  const Comp = INSPECT[id]
  return (
    <group>
      <color attach="background" args={['#14120f']} />
      <hemisphereLight args={['#f3eadc', '#2a241e', 0.7]} />
      <directionalLight
        position={[4, 7, 5]}
        intensity={2.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <spotLight position={[-5, 4, -3]} intensity={30} angle={0.6} penumbra={1} color="#ffd9b0" />
      <M g={g.cyl(4, 4, 0.06, 96)} m={mat.paint('#1d1a17', 0.35)} p={[0, -0.03, 0]} />
      <M g={g.torus(4, 0.012, 6, 128)} m={mat.brass()} p={[0, 0.0, 0]} r={[Math.PI / 2, 0, 0]} cast={false} />
      <Center bottom>
        <group ref={group}>{Comp && <Comp />}</group>
      </Center>
    </group>
  )
}

function World() {
  const scene = useStore((s) => s.scene)
  const inspect = useStore((s) => s.inspect)
  const variant = useStore((s) => s.variant)
  if (inspect) return <Inspector id={inspect} />
  const cfg = SCENES[scene]
  const C = cfg.Component
  return (
    <>
      {cfg.bg && <color attach="background" args={[cfg.bg]} />}
      <C variant={variant} />
    </>
  )
}

function Exposure() {
  const tod = useStore((s) => s.tod)
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    gl.toneMappingExposure = tod === 'night' ? 1.05 : tod === 'golden' ? 0.95 : 1
  }, [tod, gl])
  return null
}

export default function Experience() {
  const heroVisible = useStore((s) => s.heroVisible)
  const setReady = useStore((s) => s.setReady)
  const select = useStore((s) => s.select)
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 1.75))
  const [fx, setFx] = useState(() => !isTouch)
  const [fullscreen, setFullscreen] = useState(false)
  useEffect(() => {
    const f = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', f)
    return () => document.removeEventListener('fullscreenchange', f)
  }, [])
  const active = heroVisible || fullscreen

  return (
    <Canvas
      shadows
      dpr={dpr}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 38, near: 0.1, far: 2000, position: [120, 60, 160] }}
      gl={{ antialias: !fx, powerPreference: 'high-performance', alpha: false }}
      onCreated={() => setTimeout(setReady, 300)}
      onPointerMissed={(e) => e.type === 'click' && useStore.getState().selected && select(null)}
    >
      <PerformanceMonitor
        onDecline={() => {
          setDpr(1)
          setFx(false)
        }}
        onIncline={() => setDpr((d) => Math.min(d + 0.25, Math.min(window.devicePixelRatio || 1, 1.75)))}
        flipflops={3}
      />
      <Exposure />
      <Env />
      <World />
      <Rig />
      {fx && (
        <EffectComposer multisampling={4} enableNormalPass={false}>
          <Bloom mipmapBlur intensity={0.6} luminanceThreshold={1.05} luminanceSmoothing={0.25} radius={0.65} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette offset={0.3} darkness={0.55} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
