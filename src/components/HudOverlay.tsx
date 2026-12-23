import { useEffect, useState } from 'react'
import { Activity, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, CircleHelp, Expand, Layers3, RotateCcw, Upload, X } from 'lucide-react'
import { layerDetails, sectionsData, type SectionId } from '../data/sectionsData'
import type { PaletteId } from './ProceduralBetta'

const paletteOptions: Array<{ id: PaletteId; label: string; color: string }> = [
  { id: 'royal', label: 'Royal blue', color: '#2875ff' },
  { id: 'midnight', label: 'Midnight', color: '#665bff' },
  { id: 'neon', label: 'Iridescent', color: '#4ce2d6' },
]

export function HudOverlay({ section, onSection, palette, onPalette, layerProgress, onLayerProgress, selectedLayer, onLayerSelect, onLayerHover, onUpload, uploadName, onRotation, fps, contextLost, isDraggingFile }: {
  section: SectionId
  onSection: (section: SectionId) => void
  palette: PaletteId
  onPalette: (palette: PaletteId) => void
  layerProgress: number
  onLayerProgress: (progress: number) => void
  selectedLayer: string | null
  onLayerSelect: (id: string | null) => void
  onLayerHover: (id: string | null) => void
  onUpload: (file: File) => void
  uploadName: string | null
  onRotation: (rotation: { x: number; y: number }) => void
  fps: number
  contextLost: boolean
  isDraggingFile: boolean
}) {
  const [buildOpen, setBuildOpen] = useState(false)
  const [layersOpen, setLayersOpen] = useState(false)
  const [hoverLayer, setHoverLayer] = useState<string | null>(null)
  const active = sectionsData.find((item) => item.id === section)!
  const next = sectionsData[(sectionsData.findIndex((item) => item.id === section) + 1) % sectionsData.length]
  const shownLayer = hoverLayer ?? selectedLayer

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).matches('input, textarea, select, [contenteditable="true"]')) return
      if (event.key === 'Escape') { onLayerSelect(null); setLayersOpen(false); setBuildOpen(false) }
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') onSection(next.id)
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') onSection(sectionsData[(sectionsData.findIndex((item) => item.id === section) + sectionsData.length - 1) % sectionsData.length].id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next.id, onLayerSelect, onSection, section])

  return <>
    <header className="topbar">
      <button className="brand" onClick={() => onSection('hero')} aria-label="Go to beginning"><span className="brand-mark">B.</span><span>BETTA<br /><small>STUDIES IN WATER</small></span></button>
      <nav className="main-nav" aria-label="Main navigation">
        {sectionsData.map((item) => <button key={item.id} className={item.id === section ? 'nav-link active' : 'nav-link'} onClick={() => onSection(item.id)}>{item.nav}</button>)}
      </nav>
      <div className="top-actions">
        <label className="upload-button" title="Upload a GLB / GLTF model"><Upload size={14} /><span>{uploadName ? 'MODEL LOADED' : 'LOAD MODEL'}</span><input type="file" accept=".glb,.gltf,model/gltf-binary,model/gltf+json" onChange={(e) => { const file = e.target.files?.[0]; if (file) onUpload(file); e.currentTarget.value = '' }} /></label>
        <button className="icon-button" onClick={() => setBuildOpen(!buildOpen)} aria-label="Toggle build log"><Activity size={17} /></button>
      </div>
    </header>

    <div className="scene-counter"><span>{active.number}</span><i /><span>04</span><small>SPECIMEN / 001</small></div>

    <section className={`hero-copy ${section === 'layers' ? 'hero-copy-compact' : ''}`} key={section}>
      <div className="eyebrow"><span className="eyebrow-line" />{active.eyebrow}</div>
      <h1>{active.title.split('\n').map((line, i) => <span key={line}>{line}{i === 0 && <br />}</span>)}</h1>
      <p>{active.description}</p>
      {section === 'hero' ? <button className="cta-button" onClick={() => onSection('fins')}><span>EXPLORE FINS</span><ChevronRight size={15} /></button> : section === 'anatomy' ? <div className="micro-stats">
        <div><span>01</span><small>BODY LENGTH</small><strong>5–7 <em>cm</em></strong></div>
        <div><span>02</span><small>TEMPERAMENT</small><strong>Curious</strong></div>
        <div><span>03</span><small>WATER</small><strong>24–28 <em>°C</em></strong></div>
      </div> : null}
    </section>

    <div className={`palette-control ${section === 'layers' ? 'palette-control-layers' : ''}`}>
      <div className="control-label">COLOUR STUDY <span>/{paletteOptions.findIndex((item) => item.id === palette) + 1}</span></div>
      <div className="swatches">{paletteOptions.map((item) => <button key={item.id} className={`swatch ${palette === item.id ? 'selected' : ''}`} onClick={() => onPalette(item.id)} title={item.label} aria-label={item.label}><span style={{ background: item.color }} /></button>)}</div>
      <div className="palette-name">{paletteOptions.find((item) => item.id === palette)?.label}</div>
    </div>

    {section === 'fins' && <div className="fins-note"><span>ANATOMY / 01</span><h3>The caudal veil</h3><p>12 fin rays · translucent membrane · iridescent cobalt</p><div className="note-rule"><i /></div><small>DRAG TO ROTATE <span>·</span> SCROLL TO EXPLORE</small></div>}

    {section === 'layers' && <div className="layers-panel">
      <div className="panel-heading"><div><span className="panel-kicker">ANATOMICAL STUDY</span><h2>Layered view</h2></div><button className="icon-button panel-close" onClick={() => onSection('anatomy')} aria-label="Close layered view"><X size={16} /></button></div>
      <p className="panel-desc">Separate the form to reveal its structure.</p>
      <div className="slider-header"><span>ASSEMBLY</span><b>{layerProgress}<small>%</small></b></div>
      <input className="layer-slider" type="range" min="0" max="100" value={layerProgress} onChange={(e) => onLayerProgress(Number(e.target.value))} aria-label="Explode anatomical layers" />
      <div className="slider-scale"><span>INTACT</span><span>DISASSEMBLED</span></div>
      <button className={`toggle-layers ${layerProgress > 0 ? 'on' : ''}`} onClick={() => onLayerProgress(layerProgress > 0 ? 0 : 100)}><Layers3 size={15} /><span>{layerProgress > 0 ? 'ASSEMBLE FORM' : 'EXPLODE LAYERS'}</span><span className="toggle-indicator" /></button>
      <button className="layer-list-toggle" onClick={() => setLayersOpen(!layersOpen)}><span>COMPONENTS</span>{layersOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</button>
      {layersOpen && <div className="layer-list">{layerDetails.map((layer) => <button key={layer.id} className={shownLayer === layer.id ? 'layer-row selected' : 'layer-row'} onMouseEnter={() => { setHoverLayer(layer.id); onLayerHover(layer.id) }} onMouseLeave={() => { setHoverLayer(null); onLayerHover(null) }} onClick={() => onLayerSelect(selectedLayer === layer.id ? null : layer.id)}><span>{layer.index}</span><strong>{layer.name}</strong><ChevronRight size={13} /></button>)}</div>}
      {shownLayer && <div className="layer-detail"><span>{layerDetails.find((item) => item.id === shownLayer)?.index} / DETAIL</span><p>{layerDetails.find((item) => item.id === shownLayer)?.note}</p></div>}
      <small className="panel-footnote">HOVER OR SELECT A COMPONENT TO INSPECT</small>
    </div>}

    <div className="side-controls">
      <button className="round-control" onClick={() => onRotation({ x: 0, y: 0 })} title="Reset view"><RotateCcw size={14} /></button>
      <button className="round-control" onClick={() => onSection(next.id)} title={`Next: ${next.nav}`}><Expand size={14} /></button>
    </div>

    <footer className="bottom-bar">
      <div className="bottom-left"><span className="status-dot" /><span>{contextLost ? 'RENDERER RECOVERING' : 'LIVE RENDER'}</span><i />
        <span className="tech-value">WEBGL / THREE.JS</span></div>
      <div className="drag-hint"><ChevronLeft size={13} /><span>DRAG TO ROTATE</span><ChevronRight size={13} /></div>
      <div className="bottom-right"><span>BETTA SPLENDENS</span><i /><span>SIAM / THAILAND</span></div>
    </footer>

    <div className={`build-log ${buildOpen ? 'open' : ''}`}>
      <button className="build-log-head" onClick={() => setBuildOpen(!buildOpen)}><div><Activity size={14} /><span>AI / BUILD LOG</span></div><ChevronDown size={14} className={buildOpen ? 'rotated' : ''} /></button>
      {buildOpen && <div className="build-log-body"><div className="log-row"><span>RENDER STATUS</span><b>{contextLost ? 'RESTORING' : 'ACTIVE'}</b></div><div className="log-row"><span>FRAME RATE</span><b>{fps} FPS</b></div><div className="log-row"><span>ACTIVE SECTION</span><b>{active.nav}</b></div><div className="log-row"><span>MODEL</span><b>{uploadName ? 'EXTERNAL GLTF' : 'PROCEDURAL'}</b></div><div className="log-layers"><span>ACTIVE LAYERS</span><small>{layerProgress ? 'AXIS · SCALES · FINS' : 'FULL SPECIMEN'}</small></div></div>}
    </div>

    <div className="keyboard-hint"><CircleHelp size={13} /><span>USE ← → TO EXPLORE</span></div>
    <div className="scroll-progress"><span style={{ transform: `scaleY(${(sectionsData.findIndex((item) => item.id === section) + 1) / sectionsData.length})` }} /></div>
    <div className={`drop-zone ${isDraggingFile ? 'visible' : ''}`}>
      <div><Upload size={24} /><span>DROP A GLB / GLTF MODEL</span></div>
    </div>
  </>
}
