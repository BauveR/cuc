/**
 * Tubo de cristal con neón (monograma en 3D) de «Cómo trabajamos».
 * Valores del script de Blender (media-src/tube/tubo_cristal_blender.py),
 * con menos divisiones: en la web basta y pesa una décima parte.
 */
export const TUBE = {
  /** Alto total en unidades de escena. */
  height: 2,
  /** Grosor del cristal y del filamento, en unidades del SVG (98 de alto). */
  radius: 7,
  neonRadius: 1.3,
  /** Núcleo casi blanco dentro del filamento: el punto más luminoso. */
  coreRadius: 0.6,
  mesh: { sides: 40, bendSteps: 28, capSteps: 8 },
  glass: {
    tint: '#4fb8c4', // (0.45, 0.85, 0.88) del script, algo más oscuro para leerse sobre papel
    /** Opacidad del centro, extra en los bordes (Fresnel) y franja de brillo. */
    base: 0.06,
    edge: 0.75,
    streak: 0.9,
    /** Cuánto tiñe el neón el cristal por dentro (luz que lo atraviesa). */
    inner: 0.14,
  },
  neon: { core: '#e8f6ff', color: '#2ea6ff', glow: 0.2, glowRadius: 2.4 },
  /** Vueltas completas sobre su eje mientras pasan los pasos (empieza y acaba de frente). */
  turns: 1,
  /** Giro en reposo (reduced-motion y antes de empezar): de frente, se lee el monograma. */
  restAngle: 0,
  camera: { fov: 30, z: 5.2 },
} as const
