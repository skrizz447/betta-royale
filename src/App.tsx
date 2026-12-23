import { useCallback, useEffect, useRef, useState, type PointerEvent, type WheelEvent } from 'react'
import { FishScene } from './components/FishScene'
import { HudOverlay } from './components/HudOverlay'
import type { PaletteId } from './components/ProceduralBetta'
import { sectionsData, type SectionId } from './data/sectionsData'

export default function App() {
  const [section, setSection] = useState<SectionId>('hero')
  const [palette, setPalette] = useState<PaletteId>('royal')
  const [pointer, setPointer] = useState({ x: 0, y: 0 })
  const [rotation, setRotation] = useState({ x: 0, y: 0 })
  const [layerProgress, setLayerProgress] = useState(0)
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null)
  const [hoveredLayer, setHoveredLayer] = useState<string | null>(null)
  const [modelUrl, setModelUrl] = useState<string | null>(null)
  const [uploadName, setUploadName] = useState<string | null>(null)
  const [fps, setFps] = useState(60)
  const [contextLost, setContextLost] = useState(false)
  const [isDraggingFile, setIsDraggingFile] = useState(false)
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const touchOrigin = useRef<{ id: number; x: number; y: number } | null>(null)
  const lastWheel = useRef(0)
  const stageRef = useRef<HTMLDivElement>(null)
  const onContextLost = useCallback(() => setContextLost(true), [])
  const onContextRestored = useCallback(() => { setContextLost(false); setRotation({ x: 0, y: 0 }) }, [])

  const goToSection = useCallback((id: SectionId) => {
    setSection(id)
    setSelectedLayer(null)
    if (id !== 'layers') setLayerProgress(0)
  }, [])

  const selectLayer = useCallback((id: string) => setSelectedLayer(id), [])

  const loadModel = useCallback((file: File) => {
    if (!/\.(glb|gltf)$/i.test(file.name)) { window.alert('Choose a .glb or self-contained .gltf model.'); return }
    setModelUrl((current) => { if (current) URL.revokeObjectURL(current); return URL.createObjectURL(file) })
    setUploadName(file.name)
  }, [])

  useEffect(() => () => { if (modelUrl) URL.revokeObjectURL(modelUrl) }, [modelUrl])

  useEffect(() => {
    let frame = 0
    let last = performance.now()
    let frames = 0
    const measure = (now: number) => {
      frames++
      if (now - last >= 900) {
        setFps(Math.round((frames * 1000) / (now - last)))
        frames = 0
        last = now
      }
      frame = requestAnimationFrame(measure)
    }
    frame = requestAnimationFrame(measure)
    return () => cancelAnimationFrame(frame)
  }, [])

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return
    setPointer({ x: ((event.clientX - rect.left) / rect.width - 0.5) * 2, y: ((event.clientY - rect.top) / rect.height - 0.5) * 2 })
    if (drag.current && drag.current.id === event.pointerId) {
      const dx = event.clientX - drag.current.x
      const dy = event.clientY - drag.current.y
      drag.current = { ...drag.current, x: event.clientX, y: event.clientY }
      setRotation((current) => ({ x: Math.max(-0.42, Math.min(0.42, current.x + dy * 0.004)), y: current.y + dx * 0.004 }))
    }
  }

  const onWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (section === 'layers' && (event.target as HTMLElement).closest('.layers-panel')) return
    const now = Date.now()
    if (Math.abs(event.deltaY) < 20 || now - lastWheel.current < 850) return
    lastWheel.current = now
    const index = sectionsData.findIndex((item) => item.id === section)
    const nextIndex = Math.min(sectionsData.length - 1, Math.max(0, index + (event.deltaY > 0 ? 1 : -1)))
    goToSection(sectionsData[nextIndex].id)
  }

  return <main className="app-shell" ref={stageRef} onPointerMove={onPointerMove} onPointerLeave={() => { setPointer({ x: 0, y: 0 }); drag.current = null }} onPointerDown={(event) => { if ((event.button === 0 || event.pointerType === 'touch') && (event.target as HTMLElement).closest('.scene-layer')) { drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY }; if (event.pointerType === 'touch') touchOrigin.current = { id: event.pointerId, x: event.clientX, y: event.clientY }; if (event.target instanceof HTMLCanvasElement) event.target.setPointerCapture(event.pointerId) } }} onPointerUp={(event) => { const start = touchOrigin.current; if (start && start.id === event.pointerId) { const dx = event.clientX - start.x; const dy = event.clientY - start.y; if (Math.abs(dy) > 76 && Math.abs(dy) > Math.abs(dx) * 1.15) { const index = sectionsData.findIndex((item) => item.id === section); const nextIndex = Math.min(sectionsData.length - 1, Math.max(0, index + (dy < 0 ? 1 : -1))); goToSection(sectionsData[nextIndex].id) } } touchOrigin.current = null; drag.current = null; if (event.target instanceof HTMLCanvasElement && event.target.hasPointerCapture(event.pointerId)) event.target.releasePointerCapture(event.pointerId) }} onPointerCancel={() => { drag.current = null; touchOrigin.current = null }} onWheel={onWheel}
    onDragEnter={(event) => { event.preventDefault(); setIsDraggingFile(true) }}
    onDragOver={(event) => event.preventDefault()}
    onDragLeave={(event) => { event.preventDefault(); if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDraggingFile(false) }}
    onDrop={(event) => { event.preventDefault(); setIsDraggingFile(false); const file = event.dataTransfer.files[0]; if (file) loadModel(file) }}>
    <div className="scene-layer"><FishScene section={section} palette={palette} pointer={pointer} rotation={rotation} layerProgress={layerProgress} selectedLayer={hoveredLayer ?? selectedLayer} onLayerSelect={selectLayer} onLayerHover={setHoveredLayer} modelUrl={modelUrl} onContextLost={onContextLost} onContextRestored={onContextRestored} /></div>
    <div className="vignette" />
    <div className="grain" />
    <HudOverlay section={section} onSection={goToSection} palette={palette} onPalette={setPalette} layerProgress={layerProgress} onLayerProgress={setLayerProgress} selectedLayer={selectedLayer} onLayerSelect={setSelectedLayer} onLayerHover={setHoveredLayer} onUpload={loadModel} uploadName={uploadName} onRotation={setRotation} fps={fps} contextLost={contextLost} isDraggingFile={isDraggingFile} />
  </main>
}
