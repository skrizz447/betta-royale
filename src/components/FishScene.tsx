import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { AquariumBackdrop } from './AquariumBackdrop'
import { CameraRig } from './CameraRig'
import { ProceduralBetta, type PaletteId } from './ProceduralBetta'
import type { SectionId } from '../data/sectionsData'

function ResponsiveFishGroup({ children, rotation }: { children: ReactNode; rotation: { x: number; y: number } }) {
  const { size } = useThree()
  const aspect = size.width / size.height
  const scale = aspect < 0.55 ? 0.59 : aspect < 0.8 ? 0.7 : 1
  return <group position={[aspect < 0.8 ? 0 : 0.72, aspect < 0.8 ? -0.48 : 0, 0]} scale={scale} rotation={[rotation.x, rotation.y, 0]}>{children}</group>
}

function WebGLContextEvents({ onLost, onRestored }: { onLost: () => void; onRestored: () => void }) {
  const { gl } = useThree()
  useEffect(() => {
    const canvas = gl.domElement
    const lost = (event: Event) => { event.preventDefault(); onLost() }
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', onRestored)
    return () => {
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
    }
  }, [gl, onLost, onRestored])
  return null
}

function UploadedFish({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  const prepared = useMemo(() => {
    const clone = scene.clone(true)
    const bounds = new THREE.Box3().setFromObject(clone)
    const size = bounds.getSize(new THREE.Vector3())
    const center = bounds.getCenter(new THREE.Vector3())
    const max = Math.max(size.x, size.y, size.z) || 1
    clone.scale.setScalar(3.2 / max)
    clone.position.sub(center.multiplyScalar(3.2 / max))
    clone.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      object.castShadow = true
      object.receiveShadow = true
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      materials.forEach((material) => {
        if ('side' in material && material.transparent) material.side = THREE.DoubleSide
      })
    })
    return clone
  }, [scene])
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = Math.sin(clock.elapsedTime * 0.75) * 0.075
      ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.8) * 0.018
      ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.55) * 0.07
    }
  })
  return <group ref={ref}><primitive object={prepared} /></group>
}

export type FishSceneProps = {
  section: SectionId
  palette: PaletteId
  pointer: { x: number; y: number }
  rotation: { x: number; y: number }
  layerProgress: number
  selectedLayer: string | null
  onLayerSelect: (id: string) => void
  onLayerHover: (id: string | null) => void
  modelUrl: string | null
  onContextLost: () => void
  onContextRestored: () => void
}

export function FishScene(props: FishSceneProps) {
  const callbacks = useMemo(() => ({ lost: props.onContextLost, restored: props.onContextRestored }), [props.onContextLost, props.onContextRestored])
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [props.modelUrl])
  useEffect(() => {
    const dpr = window.devicePixelRatio || 1
    document.documentElement.style.setProperty('--scene-dpr', String(Math.min(dpr, 1.65)))
  }, [])
  return <Canvas
    dpr={[1, 1.65]}
    camera={{ position: [0, 0, 8.2], fov: 37, near: 0.1, far: 80 }}
    gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
    onCreated={({ gl }) => {
      gl.setClearColor('#080b10', 1)
      gl.toneMapping = THREE.ACESFilmicToneMapping
      gl.toneMappingExposure = 1.15
      gl.outputColorSpace = THREE.SRGBColorSpace
    }}
    fallback={<div className="scene-fallback">WebGL is unavailable in this browser.</div>}
  >
    <WebGLContextEvents onLost={callbacks.lost} onRestored={callbacks.restored} />
    <AquariumBackdrop />
    <CameraRig section={props.section} pointer={props.pointer} />
    <ResponsiveFishGroup rotation={{ x: props.rotation.x + props.pointer.y * 0.035, y: props.rotation.y + props.pointer.x * 0.035 }}>
      <Suspense fallback={null}>
        {props.modelUrl && !failed ? <ErrorBoundary key={props.modelUrl} onError={() => setFailed(true)}><UploadedFish url={props.modelUrl} /></ErrorBoundary> : <ProceduralBetta palette={props.palette} section={props.section} layerProgress={props.layerProgress} selectedLayer={props.selectedLayer} onLayerSelect={props.onLayerSelect} onLayerHover={props.onLayerHover} />}
      </Suspense>
    </ResponsiveFishGroup>
    <ContactShadows position={[0, -2.2, 0]} opacity={0.2} scale={9} blur={2.5} far={4} resolution={256} />
  </Canvas>
}

class ErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { error: boolean }> {
  state = { error: false }
  static getDerivedStateFromError() { return { error: true } }
  componentDidCatch() { this.props.onError() }
  render() { return this.state.error ? null : this.props.children }
}
