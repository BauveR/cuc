import { SECTION_IDS } from '@/content/sections'

/**
 * Personaje corredor del hero (gominola 3D). Valores portados del prototipo
 * de Blender + three (media-src/runner/corredor_web.html), estilo "lisa":
 * goma húmeda y brillante, sin azúcar.
 */
export const RUNNER = {
  url: '/models/runner.glb',
  clip: 'Run',
  /** Hueso que bambolea encima de la animación. */
  headBone: 'head',
  /** Unidades/segundo al perseguir el cursor. */
  speed: 2.2,
  /** Posición inicial (x): a la derecha, lejos del titular. */
  startX: 1.3,
  /** Distancia mínima al objetivo para considerarse en marcha. */
  arrive: 0.05,
  /**
   * Viaje entre secciones. Hero: el suelo es una línea a `ground` (0 arriba,
   * 1 abajo) de la sección y se va con ella al hacer scroll, como contenido.
   * `drops`: sección en la que entra flotando (Nuestro método); su punto de
   * reposo está a `ground` de `anchor`. Activa cuando su borde superior pasa
   * `activeAt` de la pantalla.
   */
  hero: { id: SECTION_IDS.intro, ground: 0.654 },
  drops: [{ id: SECTION_IDS.why, anchor: '[data-runner-ground]', ground: 0.5, activeAt: 0.15 }],
  /**
   * Fuera del hero se ve a `dropSize` (cambia a `sizeRate` por segundo). Vuelve
   * al hero cuando su suelo está ya a `returnAt` (fracción desde arriba) de la
   * pantalla.
   */
  journey: { dropSize: 0.5, sizeRate: 3, returnAt: 0.3 },
  /**
   * Flotación (gravedad cero): muelle hacia el cursor `pull` con poco
   * rozamiento `drag` (se pasa y vuelve), tope de velocidad, deriva `bob`,
   * giro sobre su eje `spin` (rad/s; más al moverse: `spinGain`), inclinación
   * por velocidad `tilt` y bajada al entrar `enter`. Vuelta al hero: se
   * queda `hover` por encima de su sitio, baja sin rebote (muelle crítico
   * `settlePull`/`settleDrag`) y se posa a menos de `arrive`.
   */
  float: {
    pull: 1.6, drag: 1.3, maxSpeed: 2.6, bob: 0.08, spin: 0.6, spinGain: 0.5, tilt: 0.28,
    enter: 0.8, hover: 0.18, settlePull: 6, settleDrag: 4.9, arrive: 0.025,
  },
  camera: { fov: 30, position: [0, 0.9, 6], target: [0, 0.5, 0] },
  jump: { crouch: 4, delay: 0.09, velocity: 3.4, kick: 9, gravity: 9.8, splat: 2.6, wobble: 0.012, land: 0.8 },
  /** Muelles: rigidez k y amortiguación d. */
  springs: { squash: [260, 9], lean: [140, 7], head: [90, 4] },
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
