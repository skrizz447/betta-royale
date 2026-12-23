import { useFrame, useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import type { SectionId } from '../data/sectionsData'

const views: Record<SectionId, { position: [number, number, number]; target: [number, number, number] }> = {
  hero: { position: [0.2, 0.15, 8.2], target: [0.25, 0, 0] },
  fins: { position: [1.72, 0.2, 5.7], target: [1.35, 0.02, 0] },
  anatomy: { position: [-1.18, 0.2, 5.5], target: [-0.52, 0.04, 0] },
  layers: { position: [0.15, 0.35, 7.2], target: [0.1, 0, 0] },
}

export function CameraRig({ section, pointer }: { section: SectionId; pointer: { x: number; y: number } }) {
  const { camera, size } = useThree()
  const destination = useMemo(() => views[section], [section])
  const targetPosition = useMemo(() => new THREE.Vector3(...destination.position), [destination])
  const lookTarget = useMemo(() => new THREE.Vector3(...destination.target), [destination])
  const desiredPosition = useMemo(() => new THREE.Vector3(), [])
  const desiredTarget = useMemo(() => new THREE.Vector3(), [])
  const smoothedTarget = useMemo(() => new THREE.Vector3(...views.hero.target), [])
  useFrame(() => {
    const portrait = size.width / size.height < 0.8
    const cameraZ = portrait ? Math.max(11.7, targetPosition.z) : targetPosition.z
    desiredPosition.set(targetPosition.x + pointer.x * 0.12, targetPosition.y - pointer.y * 0.1, cameraZ)
    desiredTarget.set(lookTarget.x + pointer.x * 0.035, lookTarget.y + (portrait ? 0.72 : 0) - pointer.y * 0.025, lookTarget.z)
    camera.position.lerp(desiredPosition, 0.035)
    smoothedTarget.lerp(desiredTarget, 0.035)
    camera.lookAt(smoothedTarget)
  })
  return null
}
