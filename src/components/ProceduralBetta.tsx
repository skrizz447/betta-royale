import { memo, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { layerDetails } from '../data/sectionsData'

export type PaletteId = 'royal' | 'midnight' | 'neon'

const palettes: Record<PaletteId, { body: string; fin: string; finLight: string; head: string; eye: string }> = {
  royal: { body: '#1263d8', fin: '#0645ce', finLight: '#8beaff', head: '#250d19', eye: '#f3e9d0' },
  midnight: { body: '#2923a2', fin: '#17105f', finLight: '#7a85ff', head: '#150d1c', eye: '#d8d5ff' },
  neon: { body: '#03a4aa', fin: '#0067d9', finLight: '#b4ffff', head: '#171322', eye: '#fff2c6' },
}
const DORSAL_ROOT: [number, number] = [0.06, 0.62]
const ANAL_ROOT: [number, number] = [0.12, -0.56]
const TAIL_ROOT: [number, number] = [1.1, 0]
const DORSAL_RAYS: Array<[number, number]> = [[-0.55, 0.52], [-0.2, 1.13], [0.35, 1.4], [0.91, 1.28], [1.12, 0.55]]
const ANAL_RAYS: Array<[number, number]> = [[-0.36, -0.48], [0.12, -0.79], [0.72, -1.12], [1.42, -1.2], [1.68, -0.92]]

type FinProps = {
  name: string
  path: THREE.Shape
  root: [number, number]
  tips: Array<[number, number]>
  color: string
  highlight: string
  opacity?: number
  offset?: [number, number, number]
  selected?: string | null
  onSelect?: (id: string) => void
  onHover?: (id: string | null) => void
}

function Fin({ name, path, root, tips, color, highlight, opacity = 0.84, offset = [0, 0, 0], selected, onSelect, onHover }: FinProps) {
  const geometry = useMemo(() => {
    const geo = new THREE.ShapeGeometry(path, 36)
    const positions = geo.getAttribute('position')
    const colors: number[] = []
    const inner = new THREE.Color(color)
    const outer = new THREE.Color(highlight)
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i)
      const y = positions.getY(i)
      const t = THREE.MathUtils.clamp(Math.hypot(x - root[0], y - root[1]) / 2.6, 0, 1)
      const c = inner.clone().lerp(outer, t * 0.8)
      colors.push(c.r, c.g, c.b)
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    return geo
  }, [path, color, highlight, root[0], root[1]])

  const rayGeometry = useMemo(() => {
    const positions: number[] = []
    for (const tip of tips) {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(root[0], root[1], 0.035),
        new THREE.Vector3((root[0] + tip[0]) / 2 + 0.08, (root[1] + tip[1]) / 2, 0.04),
        new THREE.Vector3(tip[0], tip[1], 0.035),
      )
      for (const p of curve.getPoints(10)) positions.push(p.x, p.y, p.z)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    return geo
  }, [tips, root[0], root[1]])

  const edgeGeometry = useMemo(() => {
    const points = path.getPoints(100).map((point) => new THREE.Vector3(point.x, point.y, 0.052))
    return new THREE.BufferGeometry().setFromPoints(points)
  }, [path])

  const active = selected === name
  return (
    <group position={offset}>
      <mesh geometry={geometry} onPointerOver={(e) => { e.stopPropagation(); onHover?.(name) }} onPointerOut={() => onHover?.(null)} onClick={(e) => { e.stopPropagation(); onSelect?.(name) }}>
        <meshPhysicalMaterial vertexColors transparent opacity={active ? 1 : opacity} side={THREE.DoubleSide} roughness={0.28} metalness={0.28} clearcoat={0.65} depthWrite={false} emissive={active ? highlight : '#000000'} emissiveIntensity={active ? 0.22 : 0} />
      </mesh>
      <lineSegments geometry={rayGeometry}>
        <lineBasicMaterial color={active ? '#e7fdff' : highlight} transparent opacity={active ? 0.86 : 0.47} />
      </lineSegments>
      <lineLoop geometry={edgeGeometry} renderOrder={2}>
        <lineBasicMaterial color={name === 'tail' || name === 'anal' ? '#d45166' : highlight} transparent opacity={0.72} />
      </lineLoop>
      <mesh position={[root[0], root[1], 0.05]}>
        <sphereGeometry args={[0.045, 10, 8]} />
        <meshBasicMaterial color={highlight} transparent opacity={0.72} />
      </mesh>
    </group>
  )
}

function makeCaudalFin() {
  const s = new THREE.Shape()
  s.moveTo(1.08, 0.2)
  s.bezierCurveTo(1.62, 0.56, 2.08, 1.46, 2.75, 1.33)
  s.bezierCurveTo(3.35, 1.18, 3.24, 0.56, 3.35, 0)
  s.bezierCurveTo(3.24, -0.56, 3.35, -1.18, 2.75, -1.33)
  s.bezierCurveTo(2.08, -1.46, 1.62, -0.56, 1.08, -0.2)
  s.quadraticCurveTo(1.24, 0, 1.08, 0.2)
  return s
}

function makeDorsalFin() {
  const s = new THREE.Shape()
  s.moveTo(-0.68, 0.47)
  s.bezierCurveTo(-0.48, 1.22, 0.28, 1.45, 0.76, 1.32)
  s.bezierCurveTo(1.08, 1.22, 1.18, 0.64, 1.18, 0.38)
  s.quadraticCurveTo(0.28, 0.72, -0.68, 0.47)
  return s
}

function makeAnalFin() {
  const s = new THREE.Shape()
  s.moveTo(-0.48, -0.45)
  s.bezierCurveTo(0.08, -0.76, 0.8, -1.22, 1.7, -1.2)
  s.bezierCurveTo(1.45, -0.55, 1.15, -0.15, 0.72, -0.18)
  s.quadraticCurveTo(0.1, -0.12, -0.48, -0.45)
  return s
}

function makePectoralFin(sign: number) {
  const s = new THREE.Shape()
  s.moveTo(-0.94, 0.13 * sign)
  s.bezierCurveTo(-1.34, 0.3 * sign, -1.43, 0.78 * sign, -1.76, 0.84 * sign)
  s.bezierCurveTo(-1.64, 0.38 * sign, -1.52, 0.11 * sign, -1.24, -0.03 * sign)
  s.quadraticCurveTo(-1.02, -0.02 * sign, -0.94, 0.13 * sign)
  return s
}

function ProceduralBettaView({ palette = 'royal', section = 'hero', layerProgress = 0, selectedLayer, onLayerSelect, onLayerHover }: {
  palette?: PaletteId
  section?: string
  layerProgress?: number
  selectedLayer?: string | null
  onLayerSelect?: (id: string) => void
  onLayerHover?: (id: string | null) => void
}) {
  const root = useRef<THREE.Group>(null)
  const bodyRef = useRef<THREE.Mesh>(null)
  const tailRef = useRef<THREE.Group>(null)
  const dorsalRef = useRef<THREE.Group>(null)
  const analRef = useRef<THREE.Group>(null)
  const bodyGroupRef = useRef<THREE.Group>(null)
  const scaleArmorRef = useRef<THREE.Group>(null)
  const headRef = useRef<THREE.Group>(null)
  const gillsRef = useRef<THREE.Group>(null)
  const skeletonRef = useRef<THREE.Group>(null)
  const explodedRef = useRef(0)
  const skeletonOpacity = useRef(0)
  const spineMaterial = useRef<THREE.MeshBasicMaterial>(null)
  const ribMaterials = useRef<Array<THREE.MeshBasicMaterial | null>>([])
  const colors = palettes[palette]
  const caudal = useMemo(makeCaudalFin, [])
  const dorsal = useMemo(makeDorsalFin, [])
  const anal = useMemo(makeAnalFin, [])
  const pectoralNear = useMemo(() => makePectoralFin(-1), [])
  const pectoralFar = useMemo(() => makePectoralFin(1), [])
  const tailTips = useMemo(() => Array.from({ length: 13 }, (_, i): [number, number] => {
    const t = i / 12
    return [3.31 - Math.sin(t * Math.PI) * 0.18, 1.22 - t * 2.44]
  }), [])
  const pectoralTips = useMemo<Array<[number, number]>>(() => [[-1.74, -0.76], [-1.66, -0.4], [-1.55, 0], [-1.42, 0.44], [-1.71, 0.72]], [])

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    explodedRef.current = THREE.MathUtils.damp(explodedRef.current, layerProgress / 100, 5.5, delta)
    const exploded = explodedRef.current
    skeletonOpacity.current = THREE.MathUtils.damp(skeletonOpacity.current, exploded, 5.5, delta)
    if (root.current) {
      root.current.position.y = Math.sin(t * 0.75) * 0.075
      root.current.rotation.y = Math.sin(t * 0.55) * 0.07
      root.current.rotation.z = Math.sin(t * 0.8) * 0.018
    }
    if (bodyRef.current) bodyRef.current.scale.y = 0.74 + Math.sin(t * 2.2) * 0.012
    if (tailRef.current) tailRef.current.position.x = THREE.MathUtils.damp(tailRef.current.position.x, exploded * 0.78, 6, delta)
    if (tailRef.current) tailRef.current.rotation.z = Math.sin(t * 1.1) * 0.026 + Math.sin(t * 1.45) * 0.018
    if (dorsalRef.current) dorsalRef.current.position.y = THREE.MathUtils.damp(dorsalRef.current.position.y, exploded * 0.28, 6, delta)
    if (dorsalRef.current) dorsalRef.current.rotation.z = Math.sin(t * 1.6) * 0.012
    if (analRef.current) analRef.current.position.y = THREE.MathUtils.damp(analRef.current.position.y, -exploded * 0.25, 6, delta)
    if (analRef.current) analRef.current.rotation.z = Math.sin(t * 1.35 + 0.8) * 0.012
    if (bodyGroupRef.current) bodyGroupRef.current.position.x = THREE.MathUtils.damp(bodyGroupRef.current.position.x, -exploded * 0.12, 6, delta)
    if (scaleArmorRef.current) scaleArmorRef.current.position.z = THREE.MathUtils.damp(scaleArmorRef.current.position.z, 0.82 + exploded * 0.42, 6, delta)
    if (headRef.current) headRef.current.position.x = THREE.MathUtils.damp(headRef.current.position.x, -exploded * 0.52, 6, delta)
    if (gillsRef.current) gillsRef.current.position.x = THREE.MathUtils.damp(gillsRef.current.position.x, -exploded * 0.42, 6, delta)
    if (skeletonRef.current) {
      skeletonRef.current.scale.setScalar(THREE.MathUtils.damp(skeletonRef.current.scale.x, 0.4 + exploded * 0.6, 6, delta))
      skeletonRef.current.position.z = THREE.MathUtils.damp(skeletonRef.current.position.z, 1.04 - exploded * 0.45, 6, delta)
    }
    if (spineMaterial.current) spineMaterial.current.opacity = 0.18 + skeletonOpacity.current * 0.72
    ribMaterials.current.forEach((material) => { if (material) material.opacity = skeletonOpacity.current * 0.65 })
  })

  const isFins = section === 'fins'
  const isAnatomy = section === 'anatomy'
  const focusScale = isFins ? 1.13 : isAnatomy ? 1.08 : 1

  return (
    <group ref={root} scale={focusScale}>
      {/* Tail veil */}
      <group ref={tailRef}>
        <Fin name="tail" path={caudal} root={TAIL_ROOT} tips={tailTips} color={colors.fin} highlight={colors.finLight} selected={selectedLayer} onSelect={onLayerSelect} onHover={onLayerHover} />
      </group>
      {/* Dorsal and anal fins */}
      <group ref={dorsalRef}>
        <Fin name="dorsal" path={dorsal} root={DORSAL_ROOT} tips={DORSAL_RAYS} color={colors.fin} highlight={colors.finLight} selected={selectedLayer} onSelect={onLayerSelect} onHover={onLayerHover} />
      </group>
      <group ref={analRef}>
        <Fin name="anal" path={anal} root={ANAL_ROOT} tips={ANAL_RAYS} color={colors.fin} highlight={colors.finLight} selected={selectedLayer} onSelect={onLayerSelect} onHover={onLayerHover} />
      </group>
      {/* Body / iridescent scale armour */}
      <group ref={bodyGroupRef}>
        <mesh ref={bodyRef} position={[-0.02, 0, 0.12]} scale={[1.18, 0.74, 0.61]} onPointerOver={(e) => { e.stopPropagation(); onLayerHover?.('scales') }} onPointerOut={() => onLayerHover?.(null)} onClick={(e) => { e.stopPropagation(); onLayerSelect?.('scales') }}>
          <sphereGeometry args={[1, 48, 32]} />
          <meshPhysicalMaterial color={colors.body} emissive={selectedLayer === 'scales' ? colors.finLight : '#000000'} emissiveIntensity={selectedLayer === 'scales' ? 0.18 : 0} roughness={0.24} metalness={0.52} clearcoat={1} clearcoatRoughness={0.12} iridescence={0.9} iridescenceIOR={1.4} iridescenceThicknessRange={[120, 480]} />
        </mesh>
        {/* Scales, laid in overlapping rows */}
        <group ref={scaleArmorRef} position={[0, 0, 0.82]} onPointerOver={(e) => { e.stopPropagation(); onLayerHover?.('scales') }} onPointerOut={() => onLayerHover?.(null)} onClick={(e) => { e.stopPropagation(); onLayerSelect?.('scales') }}>
          {Array.from({ length: 6 }, (_, row) => Array.from({ length: 9 }, (_, col) => {
            const x = -0.72 + col * 0.18 + (row % 2) * 0.09
            const y = -0.48 + row * 0.18
            const inside = (x * x) / 0.85 + (y * y) / 0.6 < 0.88
            if (!inside) return null
            return <mesh key={`${row}-${col}`} position={[x, y, 0.015]} rotation={[0, 0, -0.12]}>
              <circleGeometry args={[0.105, 8, 0, Math.PI]} />
              <meshPhysicalMaterial color={row % 2 ? colors.finLight : colors.body} emissive={selectedLayer === 'scales' ? colors.finLight : '#000000'} emissiveIntensity={selectedLayer === 'scales' ? 0.28 : 0} transparent opacity={0.42} roughness={0.2} metalness={0.45} side={THREE.DoubleSide} />
            </mesh>
          }))}
        </group>
        {/* Fine lateral line */}
        <mesh position={[-0.03, -0.11, 0.93]} rotation={[0, 0, -0.035]}>
          <boxGeometry args={[1.24, 0.012, 0.008]} />
          <meshBasicMaterial color={colors.finLight} transparent opacity={0.56} />
        </mesh>
      </group>
      {/* Head and gill covers */}
      <group ref={headRef} position={[0, 0, 0.1]}>
        <mesh position={[-0.78, 0.02, 0.12]} scale={[0.48, 0.48, 0.52]} onPointerOver={(e) => { e.stopPropagation(); onLayerHover?.('gills') }} onPointerOut={() => onLayerHover?.(null)} onClick={(e) => { e.stopPropagation(); onLayerSelect?.('gills') }}>
          <sphereGeometry args={[1, 32, 24]} />
          <meshPhysicalMaterial color={colors.head} emissive={selectedLayer === 'gills' ? '#9f3f5b' : '#000000'} emissiveIntensity={selectedLayer === 'gills' ? 0.28 : 0} roughness={0.28} metalness={0.38} clearcoat={0.8} />
        </mesh>
        <mesh position={[-0.52, -0.01, 0.57]} rotation={[0, 0, -0.2]} scale={[0.2, 0.34, 0.06]}>
          <sphereGeometry args={[1, 20, 16]} />
          <meshPhysicalMaterial color={palette === 'royal' ? '#491322' : colors.head} roughness={0.32} metalness={0.25} />
        </mesh>
        <mesh position={[-1.13, -0.13, 0.2]} rotation={[0, 0, Math.PI / 2 - 0.2]}>
          <coneGeometry args={[0.15, 0.35, 20]} />
          <meshPhysicalMaterial color={colors.head} roughness={0.3} metalness={0.2} />
        </mesh>
        <mesh position={[-0.96, 0.23, 0.56]}>
          <sphereGeometry args={[0.115, 24, 20]} />
          <meshBasicMaterial color={colors.eye} />
        </mesh>
        <mesh position={[-0.995, 0.23, 0.66]}>
          <sphereGeometry args={[0.066, 20, 16]} />
          <meshBasicMaterial color="#080a0e" />
        </mesh>
        <mesh position={[-1.018, 0.26, 0.72]}>
          <sphereGeometry args={[0.022, 12, 12]} />
          <meshBasicMaterial color="white" />
        </mesh>
      </group>
      {/* Gill covers move as a distinct anatomical layer */}
      <group ref={gillsRef} position={[0, 0, 0.1]}>
        <mesh position={[-0.61, -0.03, 0.635]} rotation={[0, 0, -0.08]}>
          <torusGeometry args={[0.25, 0.012, 8, 32, Math.PI * 1.35]} />
          <meshBasicMaterial color={selectedLayer === 'gills' ? '#ff99a9' : '#c44858'} transparent opacity={0.75} />
        </mesh>
        <mesh position={[-0.59, -0.03, 0.64]} rotation={[0, 0, -0.25]}>
          <sphereGeometry args={[0.2, 20, 14]} />
          <meshPhysicalMaterial color={palette === 'royal' ? '#491322' : colors.head} emissive={selectedLayer === 'gills' ? '#a23256' : '#000000'} emissiveIntensity={selectedLayer === 'gills' ? 0.3 : 0} roughness={0.32} metalness={0.25} transparent opacity={0.72} />
        </mesh>
      </group>
      {/* Pectoral fins — translucent fluttering pair */}
      <Pectorals near={pectoralNear} far={pectoralFar} tips={pectoralTips} color={colors.fin} highlight={colors.finLight} selected={selectedLayer} onSelect={onLayerSelect} onHover={onLayerHover} spread={layerProgress / 100} />
      {/* Subtle skeleton / body axis appears with exploded view */}
      <group ref={skeletonRef} position={[0, 0, 1.04]} scale={0.4}>
        <mesh position={[-0.02, 0, 0]} onPointerOver={(e) => { e.stopPropagation(); onLayerHover?.('axis') }} onPointerOut={() => onLayerHover?.(null)} onClick={(e) => { e.stopPropagation(); onLayerSelect?.('axis') }}>
          <capsuleGeometry args={[0.018, 1.48, 4, 8]} />
          <meshBasicMaterial ref={spineMaterial} color={selectedLayer === 'axis' ? '#eaffff' : '#c5e9ff'} transparent opacity={0.18} />
        </mesh>
        {Array.from({ length: 11 }, (_, i) => <mesh key={i} position={[-0.56 + i * 0.11, 0, 0]} rotation={[0, 0, Math.PI / 2]} onPointerOver={(e) => { e.stopPropagation(); onLayerHover?.('axis') }} onPointerOut={() => onLayerHover?.(null)} onClick={(e) => { e.stopPropagation(); onLayerSelect?.('axis') }}>
          <torusGeometry args={[0.12 - Math.abs(5 - i) * 0.009, 0.008, 4, 16, Math.PI]} />
          <meshBasicMaterial ref={(material) => { ribMaterials.current[i] = material }} color={selectedLayer === 'axis' ? '#eaffff' : '#b9e3ff'} transparent opacity={0} />
        </mesh>)}
      </group>
      {/* Highlighted layer label target */}
      {selectedLayer && <mesh position={selectedLayer === 'tail' ? [2.5, 0.5, 0.1] : selectedLayer === 'dorsal' ? [0.35, 1.2, 0.1] : selectedLayer === 'anal' ? [0.75, -0.9, 0.1] : [-0.3, 0.42, 0.95]}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <meshBasicMaterial color="#f2f0e9" />
      </mesh>}
      {/* Keep data imported and available for devtools layer mapping */}
      <group userData={{ layers: layerDetails.map((layer) => layer.id) }} />
    </group>
  )
}

export const ProceduralBetta = memo(ProceduralBettaView)

function Pectorals({ near, far, tips, color, highlight, selected, onSelect, onHover, spread }: {
  near: THREE.Shape
  far: THREE.Shape
  tips: Array<[number, number]>
  color: string
  highlight: string
  selected?: string | null
  onSelect?: (id: string) => void
  onHover?: (id: string | null) => void
  spread: number
}) {
  const nearRef = useRef<THREE.Group>(null)
  const farRef = useRef<THREE.Group>(null)
  const spreadRef = useRef(0)
  useFrame(({ clock }, delta) => {
    spreadRef.current = THREE.MathUtils.damp(spreadRef.current, spread, 6, delta)
    if (nearRef.current) {
      nearRef.current.rotation.y = Math.sin(clock.elapsedTime * 13) * 0.17
      nearRef.current.position.x = THREE.MathUtils.damp(nearRef.current.position.x, -spreadRef.current * 0.36, 6, delta)
    }
    if (farRef.current) farRef.current.position.x = THREE.MathUtils.damp(farRef.current.position.x, -spreadRef.current * 0.36, 6, delta)
  })
  return <>
    <group ref={nearRef} position={[0, 0, 0.88]}>
      <Fin name="pectoral" path={near} root={[-1.06, -0.08]} tips={tips} color={color} highlight={highlight} opacity={0.48} selected={selected} onSelect={onSelect} onHover={onHover} />
    </group>
    <group ref={farRef} position={[0, 0, -0.3]}>
      <Fin name="pectoral" path={far} root={[-1.06, 0.08]} tips={tips.map(([x, y]): [number, number] => [x, -y])} color={color} highlight={highlight} opacity={0.32} selected={selected} onSelect={onSelect} onHover={onHover} />
    </group>
  </>
}
