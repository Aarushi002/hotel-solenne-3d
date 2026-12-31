import Exterior from './Exterior'
import Bedroom from './Bedroom'
import Living from './Living'
import Kitchen from './Kitchen'

// Camera poses: pos / target. `limits` constrain the orbit for each space.
export const SCENES = {
  exterior: {
    label: 'Exterior',
    Component: Exterior,
    env: { day: 1, golden: 0.8, night: 0.25 },
    bg: null,
    limits: { minDistance: 30, maxDistance: 190, minPolarAngle: 0.25, maxPolarAngle: 1.45 },
    views: {
      overview: { label: 'Overview', pos: [70, 34, 92], target: [0, 16, 0] },
      entrance: { label: 'Arrival', pos: [16, 5, 50], target: [0, 6, 12] },
      aerial: { label: 'Aerial', pos: [-40, 110, 80], target: [0, 10, 4] },
      pool: { label: 'Pool', pos: [-14, 9, 30], target: [-40, 1, 2] },
    },
  },
  bedroom: {
    label: 'Grand Suite',
    Component: Bedroom,
    env: { day: 0.6, golden: 0.45, night: 0.22 },
    bg: '#0f0e0c',
    limits: { minDistance: 1.2, maxDistance: 17, minPolarAngle: 0.15, maxPolarAngle: 1.52 },
    views: {
      overview: { label: 'Overview', pos: [7.2, 7.4, 8.2], target: [0, 0.6, -0.4] },
      eye: { label: 'Eye level', pos: [2.4, 1.6, 2.7], target: [-0.4, 0.9, -1.8] },
      wardrobe: { label: 'Wardrobe', pos: [0.4, 1.7, 1.6], target: [-3.3, 1.3, 1.55] },
      window: { label: 'Window', pos: [-1.8, 1.55, -1.4], target: [3.5, 1.2, 0.6] },
    },
  },
  living: {
    label: 'Living Lounge',
    Component: Living,
    env: { day: 0.6, golden: 0.45, night: 0.22 },
    bg: '#0f0e0c',
    limits: { minDistance: 1.2, maxDistance: 18, minPolarAngle: 0.15, maxPolarAngle: 1.52 },
    views: {
      overview: { label: 'Overview', pos: [8.4, 7.6, 8.6], target: [0, 0.6, 0] },
      eye: { label: 'From the sofa', pos: [2.4, 1.3, 0.4], target: [-4, 1.3, -0.2] },
      fireplace: { label: 'Fireplace', pos: [-1.2, 1.3, 1.9], target: [-4.2, 1.1, -0.2] },
      view: { label: 'Sea view', pos: [-0.5, 1.5, 2.6], target: [0.8, 1.3, -3.6] },
    },
  },
  kitchen: {
    label: 'Gourmet Kitchen',
    Component: Kitchen,
    env: { day: 0.6, golden: 0.45, night: 0.22 },
    bg: '#0f0e0c',
    limits: { minDistance: 1.2, maxDistance: 16, minPolarAngle: 0.15, maxPolarAngle: 1.52 },
    views: {
      overview: { label: 'Overview', pos: [6.4, 6.8, 7.4], target: [-0.4, 0.6, -0.5] },
      island: { label: 'Island', pos: [1.6, 1.7, 3.2], target: [-0.8, 1.0, -0.6] },
      cooking: { label: 'Cooking wall', pos: [-0.4, 1.7, 0.2], target: [-1.2, 1.2, -3] },
    },
  },
}

export const SCENE_ORDER = ['exterior', 'bedroom', 'living', 'kitchen']
