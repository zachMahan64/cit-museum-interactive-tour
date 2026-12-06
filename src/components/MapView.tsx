import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, Line, OrbitControls } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { CELL_HEIGHT, COLUMN_CELLS, FLOOR_HEIGHT, floorY, systems, type MuseumSystem } from '../data/systems'

type V3 = [number, number, number]

const LINE = '#59616c'
const LINE_ACTIVE = '#aeb6c0'
const DOT = '#e6ebf0'
const ACCENT = '#ffb347'

const COLUMN_HALF = 0.85
const STAIR_INNER = 1.05
const STAIR_OUTER = 2.35
const WELL_HALF = 2.5
const COLUMN_TOP = COLUMN_CELLS * CELL_HEIGHT
const STAIR_TOP = floorY(5) // stairs end at floor 5; the column continues above it
const FLOOR_ITEM_LIFT = 0.3

const INITIAL_CAMERA: V3 = [16, 14, 19]
const INITIAL_TARGET: V3 = [0, 4.5, 0]

// Simplified floor outlines (plan view, x east / z south), traced loosely from the layout PDF.
const FLOOR_OUTLINES: Record<3 | 4 | 5, [number, number][]> = {
  3: [[-7.4, -5.2], [6.6, -5.2], [6.6, 6.6], [-7.4, 6.6]],
  4: [[-6.2, -4.6], [6.2, -4.6], [6.2, 0.4], [4.7, 0.4], [0.7, 4.4], [-6.2, 4.4]],
  5: [[-5.6, -4.2], [5.2, -4.2], [5.2, 1.1], [1.3, 1.1], [1.3, 4.2], [-5.6, 4.2]],
}
// The floor 3 stairwell is drawn rotated in the plan.
const WELL_ROTATION: Record<3 | 4 | 5, number> = { 3: -0.18, 4: 0, 5: 0 }

const floorOf = (s: MuseumSystem): 3 | 4 | 5 => {
  const f = Math.floor(s.pos[1] / FLOOR_HEIGHT + 1e-6) + 3
  return Math.min(5, Math.max(3, f)) as 3 | 4 | 5
}

const dotPosition = (s: MuseumSystem): V3 =>
  s.location === 'Stairs' ? s.pos : [s.pos[0], s.pos[1] + FLOOR_ITEM_LIFT, s.pos[2]]

function closed(points: [number, number][], y: number): V3[] {
  const pts = points.map(([x, z]) => [x, y, z] as V3)
  return [...pts, pts[0]]
}

function square(half: number, y: number, rot = 0): V3[] {
  const c = Math.cos(rot)
  const s = Math.sin(rot)
  const corners: [number, number][] = [[-half, -half], [half, -half], [half, half], [-half, half]]
  return closed(corners.map(([x, z]) => [x * c - z * s, x * s + z * c]), y)
}

/** Point on a square of half-size `half` at perimeter parameter t (one unit per side), rising `rise` per side. */
function spiralPoint(t: number, half: number, rise: number): V3 {
  const corners: [number, number][] = [[-1, 1], [1, 1], [1, -1], [-1, -1]]
  const i = Math.floor(t) % 4
  const f = t - Math.floor(t)
  const a = corners[i]
  const b = corners[(i + 1) % 4]
  return [(a[0] + (b[0] - a[0]) * f) * half, t * rise, (a[1] + (b[1] - a[1]) * f) * half]
}

function Stairs() {
  const { inner, outer, treads } = useMemo(() => {
    const rise = FLOOR_HEIGHT / 4 // one lap per floor
    const tMax = STAIR_TOP / rise
    const inner: V3[] = []
    const outer: V3[] = []
    for (let t = 0; t <= tMax + 1e-6; t += 0.05) {
      inner.push(spiralPoint(t, STAIR_INNER, rise))
      outer.push(spiralPoint(t, STAIR_OUTER, rise))
    }
    const treads: V3[][] = []
    for (let t = 0; t <= tMax + 1e-6; t += 0.2) {
      treads.push([spiralPoint(t, STAIR_INNER, rise), spiralPoint(t, STAIR_OUTER, rise)])
    }
    return { inner, outer, treads }
  }, [])
  return (
    <group>
      <Line points={inner} color={LINE_ACTIVE} lineWidth={1.2} />
      <Line points={outer} color={LINE_ACTIVE} lineWidth={1.2} />
      {treads.map((p, i) => (
        <Line key={i} points={p} color={LINE} lineWidth={0.8} />
      ))}
    </group>
  )
}

/** The display column inside the stairwell, divided into one cell per stair system. */
function Column() {
  const h = COLUMN_TOP
  const corners: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  return (
    <group>
      {Array.from({ length: COLUMN_CELLS + 1 }, (_, i) => {
        const y = i * CELL_HEIGHT
        const atFloor = i % 3 === 0
        return (
          <Line key={i} points={square(COLUMN_HALF, y)} color={atFloor ? LINE_ACTIVE : LINE} lineWidth={atFloor ? 1.2 : 0.9} />
        )
      })}
      {corners.map(([x, z], i) => (
        <Line key={i} points={[[x * COLUMN_HALF, 0, z * COLUMN_HALF], [x * COLUMN_HALF, h, z * COLUMN_HALF]]} color={LINE_ACTIVE} lineWidth={1.2} />
      ))}
    </group>
  )
}

function Floor({ floor, active }: { floor: 3 | 4 | 5; active: boolean }) {
  const y = floorY(floor)
  const outline = FLOOR_OUTLINES[floor]
  const shape = useMemo(() => {
    const s = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z)))
    return s
  }, [outline])
  const color = active ? LINE_ACTIVE : LINE
  const labelPos: V3 = [outline[0][0] - 0.2, y, outline[0][1] - 0.2]
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y - 0.01, 0]}>
        <shapeGeometry args={[shape]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={active ? 0.05 : 0.025} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <Line points={closed(outline, y)} color={color} lineWidth={active ? 1.6 : 1.1} />
      <Line points={square(WELL_HALF, y, WELL_ROTATION[floor])} color={color} lineWidth={1} dashed dashSize={0.25} gapSize={0.15} />
      <Html position={labelPos} center style={{ pointerEvents: 'none' }} zIndexRange={[5, 0]}>
        <div className={`floor-label${active ? ' active' : ''}`}>{floor}</div>
      </Html>
    </group>
  )
}

function Dot({
  system,
  selected,
  onSelect,
}: {
  system: MuseumSystem
  selected: boolean
  onSelect: (id: string) => void
}) {
  const [hovered, setHovered] = useState(false)
  const ring = useRef<THREE.Mesh>(null)
  const pos = dotPosition(system)
  const isFloorItem = system.location !== 'Stairs'

  useFrame(({ clock, camera }) => {
    if (!ring.current) return
    ring.current.quaternion.copy(camera.quaternion)
    const k = (clock.elapsedTime * 0.9) % 1
    ring.current.scale.setScalar(1 + k * 1.6)
    ;(ring.current.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - k)
  })

  useEffect(() => {
    if (!hovered) return
    document.body.style.cursor = 'pointer'
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered])

  const color = selected ? ACCENT : hovered ? '#ffffff' : DOT
  return (
    <group position={pos}>
      {isFloorItem && (
        <Line points={[[0, -FLOOR_ITEM_LIFT, 0], [0, 0, 0]]} color={selected ? ACCENT : LINE_ACTIVE} lineWidth={1} />
      )}
      <mesh scale={selected ? 1.5 : hovered ? 1.25 : 1}>
        <sphereGeometry args={[0.14, 20, 20]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* Larger invisible hit area, for touch. */}
      <mesh
        onClick={(e) => {
          e.stopPropagation()
          onSelect(system.id)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[0.38, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {selected && (
        <mesh ref={ring}>
          <ringGeometry args={[0.24, 0.28, 40]} />
          <meshBasicMaterial color={ACCENT} transparent depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}
      {(selected || hovered) && (
        <Html position={[0, 0.42, 0]} center style={{ pointerEvents: 'none' }} zIndexRange={[100, 50]}>
          <div className={`dot-label${selected ? ' selected' : ''}`}>{system.title}</div>
        </Html>
      )}
    </group>
  )
}

/** Starting camera position, pulled back on narrow viewports so all three floors fit. */
function cameraFor(aspect: number): THREE.Vector3 {
  const t = new THREE.Vector3(...INITIAL_TARGET)
  const offset = new THREE.Vector3(...INITIAL_CAMERA).sub(t)
  return t.add(offset.multiplyScalar(Math.max(1, 1.15 / aspect)))
}

function InitialCamera() {
  const camera = useThree((s) => s.camera)
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height))
  useEffect(() => {
    camera.position.copy(cameraFor(aspect))
  }, [])
  return null
}

/** Pans the orbit target toward the selected system; the user grabbing the controls cancels it. */
function Focus({ target, resetKey }: { target: V3 | null; resetKey: number }) {
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const goal = useRef<THREE.Vector3 | null>(null)
  const resetGoal = useRef<{ cam: THREE.Vector3; target: THREE.Vector3 } | null>(null)

  useEffect(() => {
    if (target) goal.current = new THREE.Vector3(target[0] * 0.4, target[1], target[2] * 0.4)
  }, [target])

  useEffect(() => {
    if (resetKey === 0) return
    goal.current = null
    resetGoal.current = { cam: cameraFor(size.width / Math.max(1, size.height)), target: new THREE.Vector3(...INITIAL_TARGET) }
  }, [resetKey])

  useEffect(() => {
    if (!controls) return
    const cancel = () => {
      goal.current = null
      resetGoal.current = null
    }
    controls.addEventListener('start', cancel)
    return () => controls.removeEventListener('start', cancel)
  }, [controls])

  useFrame((_, dt) => {
    if (!controls) return
    const k = 1 - Math.exp(-dt * 5)
    if (resetGoal.current) {
      camera.position.lerp(resetGoal.current.cam, k)
      controls.target.lerp(resetGoal.current.target, k)
      if (camera.position.distanceTo(resetGoal.current.cam) < 0.02) resetGoal.current = null
      controls.update()
      return
    }
    if (!goal.current) return
    const delta = goal.current.clone().sub(controls.target)
    if (delta.length() < 0.01) {
      goal.current = null
      return
    }
    delta.multiplyScalar(k)
    controls.target.add(delta)
    camera.position.add(delta)
    controls.update()
  })
  return null
}

export default function MapView({
  selectedId,
  onSelect,
}: {
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  const selected = systems.find((s) => s.id === selectedId) ?? null
  const activeFloor = selected ? floorOf(selected) : null
  const [resetKey, setResetKey] = useState(0)
  const target = useMemo(() => (selected ? dotPosition(selected) : null), [selected])

  return (
    <div className="map-canvas">
      <Canvas camera={{ position: INITIAL_CAMERA, fov: 40 }} dpr={[1, 2]}>
        <color attach="background" args={['#0d0f12']} />
        {([3, 4, 5] as const).map((f) => (
          <Floor key={f} floor={f} active={activeFloor === f} />
        ))}
        <Column />
        <Stairs />
        {systems.map((s) => (
          <Dot key={s.id} system={s} selected={s.id === selectedId} onSelect={onSelect} />
        ))}
        <OrbitControls makeDefault target={INITIAL_TARGET} enableDamping minDistance={5} maxDistance={45} maxPolarAngle={Math.PI * 0.85} />
        <InitialCamera />
        <Focus target={target} resetKey={resetKey} />
      </Canvas>
      <button className="map-reset" onClick={() => setResetKey((k) => k + 1)} aria-label="Reset map view">
        reset view
      </button>
    </div>
  )
}
