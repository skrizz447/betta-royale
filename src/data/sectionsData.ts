export type SectionId = 'hero' | 'fins' | 'anatomy' | 'layers'

export const sectionsData: Array<{
  id: SectionId
  number: string
  nav: string
  eyebrow: string
  title: string
  description: string
}> = [
  {
    id: 'hero',
    number: '01',
    nav: 'BETTA',
    eyebrow: 'BETTA SPLENDENS · SIAMESE FIGHTING FISH',
    title: 'A study in\nliving colour.',
    description: 'An icon of quiet intensity. Every movement draws a new line through the dark.',
  },
  {
    id: 'fins',
    number: '01',
    nav: 'FINS & COLOUR',
    eyebrow: '01 / THE SILK OF MOTION',
    title: 'Colour,\nset in motion.',
    description: 'A living fan of translucent membrane, electric blue and a fine carmine edge.',
  },
  {
    id: 'anatomy',
    number: '02',
    nav: 'ANATOMY',
    eyebrow: '02 / FORM & CHARACTER',
    title: 'Small in scale.\nSingular in spirit.',
    description: 'A labyrinth fish built for the stillness between breaths — curious, alert, unmistakable.',
  },
  {
    id: 'layers',
    number: '03',
    nav: 'LAYERED VIEW',
    eyebrow: '03 / INSIDE THE FORM',
    title: 'Beauty,\nlayer by layer.',
    description: 'Separate the living architecture and explore the details that give the betta its presence.',
  },
]

export const layerDetails = [
  { id: 'axis', name: 'Body axis', note: 'A flexible vertebral line anchors the body.', index: '01' },
  { id: 'scales', name: 'Iridescent scales', note: 'Overlapping scales reflect cobalt and indigo light.', index: '02' },
  { id: 'gills', name: 'Gill covers', note: 'Opercula protect the gills and move with each breath.', index: '03' },
  { id: 'dorsal', name: 'Dorsal fin', note: 'The upper fin stabilises each slow turn.', index: '04' },
  { id: 'tail', name: 'Caudal veil', note: 'Fine rays support the broad, flowing tail.', index: '05' },
  { id: 'anal', name: 'Anal fin', note: 'A long lower fin balances the silhouette.', index: '06' },
  { id: 'pectoral', name: 'Pectoral fins', note: 'Small, nearly transparent fins steer and hover.', index: '07' },
]
