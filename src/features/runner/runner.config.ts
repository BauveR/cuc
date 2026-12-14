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
  /** Vuelo de vuelta al hero: impulso inicial y aceleración hacia arriba. */
  journey: { flyKick: 2, flyAccel: 14 },
  /** Brazos por la gravedad: rad por unidad/s de velocidad vertical, tope, eje del hueso y muelle. */
  arms: { gain: 0.18, max: 1.2, axis: 'z', spring: [60, 6] },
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

/** Aspecto de la gominola (preset "lisa"). */
export const LOOK = {
  color: 0xf7f9ff,
  /** Color de la luz que atraviesa el cuerpo. */
  inside: 0xfff4ea,
  roughness: 0.12,
  clearcoat: 1,
  /** Opacidad de los bordes y anchura del borde blanco (menor = más ancho). */
  edge: 0.95,
  rim: 2.2,
  /** Cuánto se ve la cara de atrás a través del cuerpo. */
  back: 0.35,
  /** Fuerza de la translucidez. */
  sss: 0.2,
  /** Opacidad del centro (zonas finas) y de las gruesas (tronco, cabeza). */
  center: 0.35,
  thickAlpha: 0.85,
  /**
   * Cuánto opacan las zonas muy iluminadas (0…1). Sobre el papel claro casi
   * todo el cuerpo es "muy luminoso": a 1 (prototipo) se veía opaco.
   */
  glow: 0.5,
  /** Cantidad de burbujas de aire (0 = ninguna). */
  bubbles: 0.35,
} as const
