import type { SurfaceKind } from './surfaceShader'

export interface Surface {
  readonly kind: SurfaceKind
  /** Ciclos de ruido por metro de mundo. */
  readonly scale: number
  /** Altura del relieve (m): cuánto se nota a la luz rasante. */
  readonly bump: number
  /** Cuánto varía la rugosidad alrededor de la del GLB (±la mitad). */
  readonly rough: number
  /** Cuánto varía el color (±la mitad). */
  readonly tint: number
  /** Color de las vetas (solo mármol), multiplicando el de la piedra. */
  readonly vein?: string
}

/**
 * Superficies procedurales por nombre de material (los de las dos escenas no se
 * repiten). Lo que no aparece aquí queda liso, como en el GLB.
 */
export const SURFACES: Readonly<Record<string, Surface>> = {
  // Oficina: arena con ondas de viento y grano; mármol con vetas; metal cepillado.
  Arena: { kind: 'grain', scale: 0.9, bump: 0.03, rough: 0.1, tint: 0.3 },
  Piedra: { kind: 'marble', scale: 2.6, bump: 0.0008, rough: 0.2, tint: 0.1, vein: '#a39caa' },
  Aluminio: { kind: 'brushed', scale: 1, bump: 0.0004, rough: 0.25, tint: 0.06 },
  Flexo: { kind: 'brushed', scale: 1, bump: 0.0004, rough: 0.25, tint: 0.06 },
  Tirador: { kind: 'brushed', scale: 1, bump: 0.0003, rough: 0.2, tint: 0.05 },
  Mesa_clara: { kind: 'satin', scale: 3, bump: 0.0005, rough: 0.2, tint: 0.05 },
  Mesa: { kind: 'satin', scale: 3, bump: 0.0005, rough: 0.2, tint: 0.05 },
  // Synthwave: huellas suaves en el cromo (rompen los destellos) y metal cepillado.
  Cromo: { kind: 'satin', scale: 4, bump: 0.0003, rough: 0.2, tint: 0 },
  Metal_oscuro: { kind: 'brushed', scale: 1, bump: 0.0004, rough: 0.2, tint: 0.05 },
  Metal_teclas: { kind: 'brushed', scale: 1, bump: 0.0003, rough: 0.2, tint: 0.05 },
}
