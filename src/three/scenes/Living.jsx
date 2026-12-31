import { Interactive, M, useTod } from '../core'
import { RoomShell, InteriorLights } from '../Room'
import { mat } from '../materials'
import * as g from '../geo'
import { Sofa, Armchair, CoffeeTable, MediaWall, ArcLamp, Bookshelf } from '../items/living'
import { SideTable } from '../items/bedroom'
import { Plant, Rug, Art, Curtains, TableLamp } from '../items/common'

const W = 8.5
const D = 7
const H = 3.3

export default function Living() {
  const tod = useTod()
  return (
    <group>
      <InteriorLights sun={[4, 7, -12]} />
      <RoomShell
        w={W}
        d={D}
        h={H}
        floor={mat.floor(2.6, '#9c7752', '#6e5136')}
        wall={mat.plaster('#e9e3d8')}
        walls={{
          back: {
            opening: { x: 0.6, w: 5.2, h: 2.7, y: 0.22 },
            children: <Curtains width={5.2} height={3.0} drape="#8f8574" position={[0.6, 0, 0.12]} />,
          },
          left: {
            children: (
              <Interactive id="fireplace" label={[0, 2.7, 0.4]}>
                <MediaWall width={4.4} height={H} />
              </Interactive>
            ),
          },
          right: {
            children: (
              <>
                <Bookshelf position={[1.55, 0, 0]} />
                <Art w={1.3} h={0.95} palette={['#e5dccd', '#2f4a45', '#c8a46a', '#b5643f']} position={[-1.7, 1.6, 0.03]} />
              </>
            ),
          },
          front: {
            children: (
              <>
                <M g={g.box(2.2, 0.75, 0.45)} m={mat.walnut()} p={[0, 0.375, 0.225]} />
                <M g={g.box(2.22, 0.02, 0.47)} m={mat.marbleDark()} p={[0, 0.76, 0.225]} />
                <TableLamp position={[-0.7, 0.77, 0.2]} glaze="#2b2a28" />
                <Art w={1.6} h={1.0} palette={['#e9dfcf', '#c8a46a', '#2e3a3a', '#a65a3c']} position={[0, 1.7, 0.03]} />
              </>
            ),
          },
        }}
      />
      <Rug w={4.4} d={3.8} base="#cfc4b3" border="#2f4a45" position={[0.1, 0, 0]} />

      <Interactive id="sofa" label={[0, 1.3, 0]} position={[1.75, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <Sofa />
      </Interactive>
      <Interactive id="armchair" label={[0, 1.2, 0]} position={[-0.1, 0, -1.95]}>
        <Armchair />
      </Interactive>
      <Armchair position={[-0.1, 0, 1.95]} rotation={[0, Math.PI, 0]} />
      <Interactive id="coffeeTable" label={[0, 1.0, 0]} position={[-0.1, 0, 0]}>
        <CoffeeTable />
      </Interactive>
      <Interactive id="arcLamp" label={[0.9, 2.5, 0]} position={[3.05, 0, -1.75]} rotation={[0, Math.PI - 0.5, 0]}>
        <ArcLamp />
      </Interactive>
      <SideTable position={[1.85, 0, 1.65]} />
      <M g={g.cyl(0.08, 0.06, 0.2, 24)} m={mat.ceramic('#b86d4b')} p={[1.85, 0.61, 1.65]} />
      <Plant position={[3.7, 0, -3.0]} seed={2} scale={1.15} />
      <Plant position={[-3.7, 0, 3.0]} seed={6} scale={0.9} pot="#d8cfc2" />
      {/* recessed ceiling downlights */}
      {[-2, 0, 2].map((x) =>
        [-2, 2].map((z) => (
          <M key={x + '_' + z} g={g.cyl(0.07, 0.07, 0.01, 20)} m={mat.glow('#fff1da', tod === 'day' ? 1 : 3)} p={[x, H - 0.006, z]} cast={false} />
        )),
      )}
    </group>
  )
}
