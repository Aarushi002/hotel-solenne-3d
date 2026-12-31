import { createContext, useContext, useRef } from 'react'
import { Html } from '@react-three/drei'
import { useStore } from '../store'
import { ITEMS } from './itemData'

/** Scene context: lets offscreen renders (gallery snapshots) override time of day & toggles. */
export const SceneCtx = createContext({ interactive: true })

export function useTod() {
  const ctx = useContext(SceneCtx)
  const tod = useStore((s) => s.tod)
  return ctx.tod ?? tod
}

export function useToggle(key) {
  const ctx = useContext(SceneCtx)
  const v = useStore((s) => s.toggles[key])
  return ctx.toggles && key in ctx.toggles ? ctx.toggles[key] : v
}

/** Mesh shorthand with shadows on by default. */
export function M({ g, m, p, r, s, cast = true, recv = true, children, ...rest }) {
  return (
    <mesh geometry={g} material={m} position={p} rotation={r} scale={s} castShadow={cast} receiveShadow={recv} {...rest}>
      {children}
    </mesh>
  )
}

/** Wraps furniture so it can be hovered, labelled and clicked into the info card / inspector. */
export function Interactive({ id, label = [0, 1.2, 0], children, ...rest }) {
  const ctx = useContext(SceneCtx)
  const hovered = useStore((s) => s.hovered === id)
  const setHovered = useStore((s) => s.setHovered)
  const select = useStore((s) => s.select)
  const inspecting = useStore((s) => s.inspect)
  const down = useRef(0)

  if (!ctx.interactive || inspecting) return <group {...rest}>{children}</group>

  return (
    <group
      {...rest}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(id)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(null)
        document.body.style.cursor = ''
      }}
      onPointerDown={() => (down.current = performance.now())}
      onClick={(e) => {
        e.stopPropagation()
        if (e.delta > 6 || performance.now() - down.current > 400) return
        select(id)
      }}
    >
      {children}
      {hovered && (
        <Html position={label} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="hover-tag">
            <span className="dot" />
            {ITEMS[id]?.name}
            <em>Click to explore</em>
          </div>
        </Html>
      )}
    </group>
  )
}
