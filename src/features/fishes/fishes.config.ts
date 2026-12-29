/**
 * Peces de «Por qué CUC Hearts» (recortados de media-src/fishes.png con
 * scripts/split-fishes.py). Nadan en círculo con el scroll de la sección.
 */
export interface Fish {
  readonly id: 'fish-1' | 'fish-2' | 'fish-3'
  /** Tamaño nativo del recorte (px): width/height → CLS 0. */
  readonly width: number
  readonly height: number
  /**
   * Hacia dónde mira la cabeza en el recorte (grados de pantalla: 0 = derecha,
   * 90 = abajo). Se gira para que la cabeza apunte hacia donde nada.
   */
  readonly head: number
  /** Reflejado: así los tres nadan con el lomo hacia fuera del círculo. */
  readonly mirror: boolean
}

export const FISHES: readonly Fish[] = [
  { id: 'fish-1', width: 304, height: 273, head: 137, mirror: true },
  { id: 'fish-2', width: 387, height: 394, head: 56, mirror: false },
  { id: 'fish-3', width: 443, height: 374, head: 33, mirror: false },
]

export const SWIM = {
  /** Radio del círculo, en fracción del lado del marco. */
  radius: 0.28,
  /** Ancho del pez más grande, en fracción del lado del marco (el resto, a escala). */
  size: 0.36,
  /** Vueltas completas a lo largo de la sección. */
  turns: 1,
  /** Ángulo inicial del primer pez (grados); los demás, repartidos a 360/n. */
  start: -90,
  /** Coleteo: grados de balanceo y ciclos por vuelta. */
  wobble: { degrees: 5, cycles: 9 },
} as const

export const fishUrl = (id: Fish['id'], format: 'avif' | 'webp'): string => `/images/${id}.${format}`
