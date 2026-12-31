import { Interactive, M } from '../core'
import { RoomShell, InteriorLights } from '../Room'
import { mat } from '../materials'
import * as g from '../geo'
import { BackRun, Cooktop, Fridge, OvenTower, Pantry, Island, Stool, Pendant, CoffeeMachine, Kettle, HerbPots } from '../items/kitchen'
import { Plant, Art, Rug } from '../items/common'

const W = 7
const D = 6
const H = 3

export default function Kitchen() {
  return (
    <group>
      <InteriorLights sun={[-12, 7, 4]} />
      <RoomShell
        w={W}
        d={D}
        h={H}
        floor={mat.floor(2.4, '#c2a27c', '#8f6f4f')}
        wall={mat.plaster('#ebe6dc')}
        walls={{
          left: { opening: { x: -0.9, w: 2.4, h: 1.7, y: 0.95 } },
          right: {
            children: (
              <>
                <Art w={1.2} h={0.9} palette={['#efe7da', '#2f3a35', '#c8a46a', '#b5643f']} position={[0.2, 1.6, 0.03]} />
              </>
            ),
          },
        }}
      />
      <group position={[-3.5, 0, -3]}>
        <BackRun
          modules={[
            ['door', 0.6],
            ['door', 0.6],
            ['drawers', 0.6],
            ['cook', 0.9],
            ['drawers', 0.6],
            ['door', 0.6],
          ]}
          uppers={['solid', 'glass', 'solid', null, 'solid', 'glass']}
        />
      </group>
      <Interactive id="cooktop" label={[0, 2.0, 0.4]} position={[-1.25, 0, -3]}>
        <Cooktop ceiling={H} />
      </Interactive>
      <Interactive id="fridge" label={[0.46, 2.75, 0.6]} position={[0.42, 0, -3]}>
        <Fridge />
      </Interactive>
      <Interactive id="oven" label={[0.31, 2.75, 0.6]} position={[1.42, 0, -3]}>
        <OvenTower />
      </Interactive>
      <Pantry w={0.8} position={[2.04, 0, -3]} />
      <Plant position={[3.15, 0, -2.6]} seed={5} />

      <Interactive id="coffee" label={[0, 0.7, 0]} position={[-3.15, 0.94, -2.72]}>
        <CoffeeMachine />
      </Interactive>
      <Kettle position={[0.05, 0.94, -2.75]} />
      <HerbPots position={[-2.6, 0.94, -2.8]} />
      <M g={g.rbox(0.35, 0.3, 0.02, 0.01)} m={mat.paint('#c9b48f', 0.7)} p={[-2.0, 1.11, -2.9]} r={[-0.25, 0, 0]} />

      <Interactive id="island" label={[0, 1.6, 0]} position={[-0.6, 0, 0.2]}>
        <Island />
      </Interactive>
      {[-1.5, -0.6, 0.3].map((x, i) => (
        <group key={x}>
          {i === 1 ? (
            <Interactive id="stool" label={[0, 1.2, 0]} position={[x, 0, 1.12]} rotation={[0, Math.PI, 0]}>
              <Stool />
            </Interactive>
          ) : (
            <Stool position={[x, 0, 1.12]} rotation={[0, Math.PI + (i - 1) * 0.12, 0]} />
          )}
          <Pendant position={[x, 0, 0.2]} drop={1.05} ceiling={H} />
        </group>
      ))}
      <Rug w={3.2} d={1.0} base="#d6cbb8" border="#2f3a35" position={[-0.6, 0, -1.25]} />
      <Plant position={[-3.1, 0, 2.6]} seed={8} scale={0.95} pot="#d8cfc2" />
    </group>
  )
}
