import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

function Gravel() {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const count = 520
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const stones = useMemo(() => Array.from({ length: count }, () => {
    const x = (Math.random() - 0.5) * 18
    const z = (Math.random() - 0.5) * 9 - 1
    const size = 0.025 + Math.random() * 0.08
    return { x, z, size, color: new THREE.Color().setHSL(0.1 + Math.random() * 0.08, 0.08 + Math.random() * 0.12, 0.55 + Math.random() * 0.28), y: -2.6 + Math.random() * 0.12 }
  }), [])
  useEffect(() => {
    if (!mesh.current) return
    stones.forEach((stone, i) => {
      dummy.position.set(stone.x, stone.y, stone.z)
      dummy.rotation.set(Math.random(), Math.random(), Math.random())
      dummy.scale.set(stone.size * 1.6, stone.size * 0.62, stone.size)
      dummy.updateMatrix()
      mesh.current?.setMatrixAt(i, dummy.matrix)
      mesh.current?.setColorAt(i, stone.color)
    })
    if (mesh.current) {
      mesh.current.instanceMatrix.needsUpdate = true
      if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
    }
  }, [dummy, stones])
  return <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
    <icosahedronGeometry args={[1, 1]} />
    <meshStandardMaterial roughness={0.85} metalness={0.05} />
  </instancedMesh>
}

function CausticGlow() {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.12) * 0.035
      ref.current.position.x = Math.sin(clock.elapsedTime * 0.2) * 0.18
    }
  })
  return <group ref={ref} position={[0, 2.2, -2.8]}>
    {Array.from({ length: 13 }, (_, i) => <mesh key={i} position={[-4.3 + i * 0.72, 0, 0]} rotation={[0, 0, (i % 2 ? 1 : -1) * 0.38]}>
      <planeGeometry args={[0.035 + (i % 3) * 0.016, 4.8]} />
      <meshBasicMaterial color={i % 3 === 0 ? '#4fb9d4' : '#6c91c6'} transparent opacity={0.035} depthWrite={false} />
    </mesh>)}
  </group>
}

function Driftwood() {
  return <group position={[-4.2, -0.35, -3.8]} rotation={[0, 0, -0.08]}>
    <mesh castShadow position={[0, 0, 0]} rotation={[0, 0, 0.24]}>
      <cylinderGeometry args={[0.2, 0.42, 4.2, 9, 4]} />
      <meshStandardMaterial color="#14171b" roughness={0.74} />
    </mesh>
    <mesh castShadow position={[0.45, 1.05, 0]} rotation={[0, 0, -0.75]}>
      <cylinderGeometry args={[0.11, 0.2, 2.3, 8, 3]} />
      <meshStandardMaterial color="#17191d" roughness={0.7} />
    </mesh>
    <mesh castShadow position={[-0.1, 1.5, 0.12]} rotation={[0, 0, 0.55]}>
      <cylinderGeometry args={[0.08, 0.16, 1.6, 8, 3]} />
      <meshStandardMaterial color="#111519" roughness={0.75} />
    </mesh>
  </group>
}

export function AquariumBackdrop() {
  return <>
    <color attach="background" args={['#080b10']} />
    <fog attach="fog" args={['#080b10', 8, 21]} />
    <ambientLight intensity={0.34} color="#8cabc9" />
    <spotLight position={[0, 7, 4]} angle={0.58} penumbra={0.9} intensity={10} color="#d4ecff" distance={18} />
    <pointLight position={[-4, 0.8, 2]} intensity={5} color="#246bff" distance={11} />
    <pointLight position={[4, 0.2, -1]} intensity={3.5} color="#c84c65" distance={10} />
    <directionalLight position={[3, 2, 5]} intensity={1.5} color="#8fd4ff" />
    <Environment resolution={128}>
      <Lightformer form="rect" intensity={2.5} color="#dcecff" scale={[7, 1.5, 1]} position={[0, 5, -3]} />
      <Lightformer form="rect" intensity={3} color="#2f75ff" scale={[1, 5, 1]} position={[-5, 0, 1]} />
      <Lightformer form="rect" intensity={2.4} color="#e45c76" scale={[1, 3, 1]} position={[5, 1, -2]} />
      <Lightformer form="ring" intensity={1.2} color="#b4eaff" scale={2} position={[0, 2, 4]} />
    </Environment>
    <group position={[0, 0, -5.5]}>
      <mesh position={[-7, 0, 0]}>
        <boxGeometry args={[0.2, 8, 0.2]} />
        <meshStandardMaterial color="#10151b" roughness={0.32} metalness={0.7} />
      </mesh>
      <mesh position={[7, 0.5, 0]} rotation={[0, 0, -0.1]}>
        <boxGeometry args={[0.18, 9, 0.18]} />
        <meshStandardMaterial color="#0d131a" roughness={0.3} metalness={0.72} />
      </mesh>
      <mesh position={[5.5, -0.5, -1]} rotation={[0, 0, 0.2]}>
        <cylinderGeometry args={[0.28, 0.5, 4, 8, 3]} />
        <meshStandardMaterial color="#131619" roughness={0.82} />
      </mesh>
    </group>
    <Driftwood />
    <CausticGlow />
    <Gravel />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.62, 0]}>
      <planeGeometry args={[40, 24]} />
      <meshStandardMaterial color="#777c7f" roughness={0.92} metalness={0.08} />
    </mesh>
    <Sparkles count={58} scale={[13, 5.8, 7]} size={2.2} speed={0.18} opacity={0.32} color="#a7dfff" position={[0, 0.3, -0.5]} />
    <Sparkles count={18} scale={[10, 4, 6]} size={4} speed={0.09} opacity={0.2} color="#e8f7ff" position={[0, 0.5, 0.6]} />
  </>
}
