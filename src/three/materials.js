// Shared, cached PBR materials. Every scene pulls from here so GPU programs and textures are reused.
import * as THREE from 'three'
import { tex, rep } from './textures'

const M = new Map()
const get = (key, fn) => {
  if (!M.has(key)) M.set(key, fn())
  return M.get(key)
}

export const mat = {
  fabric: (color, sheen = 0.6) =>
    get('fabric' + color + sheen, () => {
      const c = new THREE.Color(color)
      return new THREE.MeshPhysicalMaterial({
        color: c,
        map: rep(tex.fabric(), 4),
        roughness: 0.92,
        sheen,
        sheenRoughness: 0.55,
        sheenColor: c.clone().lerp(new THREE.Color('#ffffff'), 0.35),
      })
    }),
  velvet: (color) =>
    get('velvet' + color, () => {
      const c = new THREE.Color(color)
      return new THREE.MeshPhysicalMaterial({
        color: c,
        roughness: 0.75,
        sheen: 1,
        sheenRoughness: 0.35,
        sheenColor: c.clone().lerp(new THREE.Color('#ffffff'), 0.5),
      })
    }),
  linen: () =>
    get('linen', () =>
      new THREE.MeshPhysicalMaterial({
        color: '#f6f3ec',
        map: rep(tex.fabric(), 6),
        roughness: 0.95,
        sheen: 0.4,
        sheenRoughness: 0.8,
        sheenColor: new THREE.Color('#ffffff'),
      }),
    ),
  sheer: () =>
    get('sheer', () =>
      new THREE.MeshStandardMaterial({
        color: '#f4f0e8',
        map: rep(tex.fabric(), 8),
        roughness: 1,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    ),
  drape: (color) =>
    get('drape' + color, () =>
      new THREE.MeshStandardMaterial({ color, map: rep(tex.fabric(), 6), roughness: 0.95, side: THREE.DoubleSide }),
    ),
  walnut: (r = 1) =>
    get('walnut' + r, () =>
      new THREE.MeshStandardMaterial({ map: rep(tex.wood('#7a4e33', '#3e2618', 'walnut'), r), roughness: 0.42 }),
    ),
  oak: (r = 1) =>
    get('oak' + r, () =>
      new THREE.MeshStandardMaterial({ map: rep(tex.wood('#c9a37a', '#9a7552', 'oak'), r), roughness: 0.5 }),
    ),
  floor: (r = 2, light = '#b8956b', dark = '#8a6a48') =>
    get('floor' + r + light, () =>
      new THREE.MeshStandardMaterial({
        map: rep(tex.planks(light, dark), r),
        roughness: 0.38,
        metalness: 0.0,
      }),
    ),
  marble: (r = 1) =>
    get('marble' + r, () =>
      new THREE.MeshPhysicalMaterial({
        map: rep(tex.marble('#f4f1eb', '#8f8676', 'calacatta'), r),
        roughness: 0.12,
        clearcoat: 0.6,
        clearcoatRoughness: 0.12,
      }),
    ),
  marbleDark: (r = 1) =>
    get('marbleDark' + r, () =>
      new THREE.MeshPhysicalMaterial({
        map: rep(tex.marble('#1c1b1a', '#cfc6b6', 'nero'), r),
        roughness: 0.15,
        clearcoat: 0.7,
        clearcoatRoughness: 0.1,
      }),
    ),
  travertine: (rx = 1, ry = rx) =>
    get('trav' + rx + 'x' + ry, () =>
      new THREE.MeshStandardMaterial({ map: rep(tex.travertine(), rx, ry), roughness: 0.75 }),
    ),
  plaster: (color = '#ece6dc') =>
    get('plaster' + color, () => new THREE.MeshStandardMaterial({ color, map: rep(tex.plaster(), 3), roughness: 0.95 })),
  paint: (color, rough = 0.6) => get('paint' + color + rough, () => new THREE.MeshStandardMaterial({ color, roughness: rough })),
  lacquer: (color) =>
    get('lacq' + color, () =>
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.5 }),
    ),
  ceramic: (color = '#efe9df') =>
    get('cer' + color, () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.15 })),
  brass: () => get('brass', () => new THREE.MeshStandardMaterial({ color: '#d1a861', metalness: 1, roughness: 0.24 })),
  bronze: () => get('bronze', () => new THREE.MeshStandardMaterial({ color: '#7d5f3f', metalness: 0.9, roughness: 0.38 })),
  steel: () => get('steel', () => new THREE.MeshStandardMaterial({ color: '#d4d7da', metalness: 1, roughness: 0.28 })),
  chrome: () => get('chrome', () => new THREE.MeshStandardMaterial({ color: '#f2f2f2', metalness: 1, roughness: 0.06 })),
  blackMetal: () => get('blackMetal', () => new THREE.MeshStandardMaterial({ color: '#1b1a19', metalness: 0.8, roughness: 0.4 })),
  blackGlass: () =>
    get('blackGlass', () =>
      new THREE.MeshPhysicalMaterial({ color: '#09090a', roughness: 0.06, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03 }),
    ),
  glass: (opacity = 0.18, color = '#cfe0e6') =>
    get('glass' + opacity + color, () =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.02,
        metalness: 0.1,
        transparent: true,
        opacity,
        depthWrite: false,
        envMapIntensity: 1.6,
        side: THREE.DoubleSide,
      }),
    ),
  facadeGlass: () =>
    get('facadeGlass', () =>
      new THREE.MeshStandardMaterial({ color: '#8b9ba6', metalness: 0.92, roughness: 0.07, envMapIntensity: 1.2 }),
    ),
  water: () =>
    get('water', () =>
      new THREE.MeshPhysicalMaterial({
        color: '#2c95b8',
        roughness: 0.04,
        metalness: 0.1,
        clearcoat: 1,
        transmission: 0,
        envMapIntensity: 1.5,
      }),
    ),
  leaf: (color = '#3f5f34') =>
    get('leaf' + color, () => new THREE.MeshStandardMaterial({ color, roughness: 0.55, side: THREE.DoubleSide })),
  glow: (color = '#ffd8a0', intensity = 2.5) =>
    get('glow' + color + intensity, () =>
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), toneMapped: false }),
    ),
  shade: (on) =>
    get('shade' + on, () =>
      new THREE.MeshStandardMaterial({
        color: '#efe6d6',
        map: rep(tex.fabric(), 3),
        roughness: 1,
        side: THREE.DoubleSide,
        emissive: new THREE.Color('#ffc98a'),
        emissiveIntensity: on ? 1.1 : 0,
      }),
    ),
  texture: (key, t, rough = 0.9) =>
    get('tex' + key, () => new THREE.MeshStandardMaterial({ map: t, roughness: rough })),
  basicTex: (key, t) => get('basic' + key, () => new THREE.MeshBasicMaterial({ map: t, toneMapped: false })),
  ghost: () => get('ghost', () => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })),
}
