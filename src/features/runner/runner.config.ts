import { SECTION_IDS } from '@/content/sections'

/**
 * Personaje 3D (burbuja de jabón) que flota tras el cursor, en el hero y en
 * Nuestro método. Modelo y materiales portados del prototipo de Blender +
 * three (media-src/runner/corredor_web.html).
 */
export const RUNNER = {
  url: '/models/runner.glb',
  clip: 'Run',
  /** Hueso de la cabeza (saludo). */
  headBone: 'head',
  /** Reposo en el hero (x): a la derecha, lejos del titular. */
  startX: 1.3,
  /**
   * Zonas. Hero: reposo con los pies en la línea a `ground` (0 arriba, 1
   * abajo) de la sección; se va con ella al hacer scroll, como contenido.
   * `drops`: sección a la que pasa (Nuestro método), con el reposo en el
   * centro de `anchor` (`ground` 0.5). Pasa a ella cuando su borde superior
   * cruza `activeAt` de la pantalla.
   */
  hero: { id: SECTION_IDS.intro, ground: 0.654 },
  drops: [{ id: SECTION_IDS.why, anchor: '[data-runner-ground]', ground: 0.5, activeAt: 0.15 }],
  /** Tamaño en el hero 1; en la sección `dropSize` (cambia a `sizeRate` por segundo). */
  journey: { dropSize: 0.5, sizeRate: 3 },
  /**
   * Flotación (gravedad cero): muelle hacia el cursor `pull` con poco
   * rozamiento `drag` (se pasa y vuelve), tope de velocidad, deriva `bob`,
   * giro sobre su eje `spin` (rad/s; más al moverse: `spinGain`) e
   * inclinación por velocidad `tilt`.
   */
  float: { pull: 1.6, drag: 1.3, maxSpeed: 2.6, bob: 0.08, spin: 0.6, spinGain: 0.5, tilt: 0.28 },
  camera: { fov: 30, position: [0, 0.9, 6], target: [0, 0.5, 0] },
  lights: {
    sky: 0xcfe8ff,
    ground: 0xd2f6f2,
    /** Intensidad del relleno cielo/suelo (luz neutra: más = más blanco). */
    ambient: 0.4,
    /** Exposición global. Menos = el blanco no satura y se ven los colores. */
    exposure: 0.55,
    blue: { color: 0x4f86ff, intensity: 18, offset: [-1.6, 1.4, -0.6] },
    turquoise: { color: 0x2fd9c8, intensity: 16, offset: [1.6, 0.6, 1.2] },
    sun: { intensity: 0.9, position: [2, 4, 3] },
  },
} as const

/** Aspecto del personaje: burbuja de jabón (clara, con película iridiscente). */
export const LOOK = {
  /** Difuso (casi nada: el color sale de la película y de la luz que atraviesa). */
  color: 0x1a2a3a,
  /** Tinte en las zonas finas (brazos, bordes) y en las gruesas (tronco, cabeza). */
  shallow: 0xe6f4ff,
  deep: 0x9fb4ff,
  /** Índice de refracción (agua jabonosa) y fuerza del entorno refractado. */
  ior: 1.33,
  refraction: 0.7,
  roughness: 0.02,
  clearcoat: 1,
  /** Opacidad de los bordes y anchura del borde (menor = más ancho). */
  edge: 0.9,
  rim: 2.2,
  /** Cuánto se ve la cara de atrás a través del cuerpo. */
  back: 0.55,
  /** Fuerza de la translucidez (luces de color que atraviesan el cuerpo). */
  sss: 0.12,
  /** Opacidad de las zonas finas y de las gruesas: clara, pero legible sobre el papel. */
  center: 0.32,
  thickAlpha: 0.5,
  /** Cuánto opacan los brillos (0…1). */
  glow: 0.7,
  /** Película: fuerza, grosor mínimo y máximo (nm) y velocidad del flujo. */
  film: 0.75,
  filmMin: 180,
  filmMax: 720,
  filmSpeed: 1,
} as const
