import type { GpuProfile } from '@/features/hero3d/quality'

/**
 * Bloom y corrección de color cuestan un render HDR con MSAA y varios pases
 * a pantalla completa: en escritorio desde tier 2, en móvil solo tier 3.
 * Por debajo se dibuja directo (la escena sigue viéndose bien, sin halo).
 */
export const effectsForGpu = (gpu: GpuProfile | undefined): boolean =>
  !!gpu && gpu.tier >= (gpu.isMobile ? 3 : 2)
