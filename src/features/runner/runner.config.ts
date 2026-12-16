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
   * Viaje entre secciones. Suelo = línea a `ground` (0 arriba, 1 abajo) del
   * elemento `anchor` de la sección (o de la sección entera).
   * Hero: 0.654 = donde caía y = 0 cuando el lienzo era la sección.
   * `drops`: secciones en las que cae después (por ahora, Servicios: de pie
   * justo donde termina la foto, ground 1). Activa cuando su borde superior pasa
   * `activeAt` de la pantalla.
   */
  hero: { id: SECTION_IDS.intro, ground: 0.654 },
  drops: [{ id: SECTION_IDS.services, anchor: '[data-runner-ground]', ground: 1, activeAt: 0.15 }],
  /**
   * Vuelo de vuelta al hero: impulso inicial y aceleración hacia arriba.
   * Fuera del hero se ve a `dropSize` de su tamaño (encoge al caer, a
   * `sizeRate` por segundo: ~0.5 al aterrizar) y lo recupera al volver.
   */
  journey: { flyKick: 2, flyAccel: 14, dropSize: 0.5, sizeRate: 4 },
  /**
   * Saludo al cargar: espera (s, tras la cortinilla), subir/agitar/bajar (s),
   * brazo arriba (rad), codo doblado ± vaivén (rad) y su ritmo (rad/s).
   */
  wave: { delay: 1.2, raise: 0.45, hold: 1.6, lower: 0.5, upper: 1.75, bend: 0.75, swing: 0.35, rate: 11 },
  /**
   * Brazos movidos por el aire: rad por u/s cayendo y tope; al subir cuelgan
   * (rad por u/s y tope); aleteo (rad); ángulo con el que la pose pasa del
   * todo a la del aire; muelle (k, d).
   */
  arms: { gain: 0.18, max: 1.5, hangGain: 0.05, hang: 0.25, flutter: 0.12, blend: 0.4, spring: [60, 10] },
  /**
   * Salida del hero al bajar (fracciones de su altura ya scrolleadas):
   * empieza en `start` (el suelo se queda ahí) y acaba en `end`, a `depth`
   * unidades hacia el fondo.
   */
  exit: { start: 0.03, end: 0.5, depth: 14 },
  camera: { fov: 30, position: [0, 0.9, 6], target: [0, 0.5, 0] },
  jump: { crouch: 4, delay: 0.09, velocity: 3.4, kick: 9, gravity: 9.8, splat: 2.6, wobble: 0.012 },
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

/** Aspecto de la gominola: gelatina de cristal turquesa → azul. */
export const LOOK = {
  /** Difuso (casi nada: el color sale de la luz que atraviesa el cuerpo). */
  color: 0x0d3a52,
  /** Color en las zonas finas (brazos, bordes) y en las gruesas (tronco, cabeza). */
  shallow: 0x6ff2e4,
  deep: 0x1d4fe0,
  /** Índice de refracción (gelatina ≈ agua) y fuerza del entorno refractado. */
  ior: 1.33,
  refraction: 1.1,
  roughness: 0.04,
  clearcoat: 1,
  /** Opacidad de los bordes y anchura del borde (menor = más ancho). */
  edge: 0.95,
  rim: 3,
  /** Cuánto se ve la cara de atrás a través del cuerpo. */
  back: 0.45,
  /** Fuerza de la translucidez (luces de color que atraviesan el cuerpo). */
  sss: 0.35,
  /** Opacidad de las zonas finas y de las gruesas: el color debe leerse sobre el papel. */
  center: 0.6,
  thickAlpha: 0.92,
  /** Cuánto opacan los brillos (0…1). */
  glow: 0.6,
} as const
