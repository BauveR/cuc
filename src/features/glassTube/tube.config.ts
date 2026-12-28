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
  neonRadius: 1.1,
  mesh: { sides: 40, bendSteps: 28, capSteps: 8 },
  glass: {
    tint: '#73d9e0', // (0.45, 0.85, 0.88) del script
    ior: 1.5,
    roughness: 0.04,
    opacity: 0.32,
  },
  neon: { color: '#1499ff', glow: 0.22, glowRadius: 2.6 },
  /** Vueltas completas sobre su eje mientras la sección cruza la pantalla. */
  turns: 1,
  /** Giro inicial (rad): de tres cuartos, para que se lea el volumen. */
  restAngle: -0.6,
  camera: { fov: 30, z: 5.2 },
} as const
