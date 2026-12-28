import { Color, Fog } from 'three'
import type { DavidSceneId } from './david.config'
import type { ConeConfig } from './lightCones'

export interface Volumetric {
  /** Haces de luz bajo las bombillas de los flexos. */
  readonly cones?: ConeConfig
  /** Bruma: lo lejano (dunas, palmeras del fondo) se funde con el horizonte. */
  readonly haze?: { readonly color: string; readonly near: number; readonly far: number }
}

/**
 * Oficina: conos cálidos bajo los dos flexos y bruma rosada en la distancia.
 * Synthwave: sus rayos de sol van en el post-procesado (look.config).
 */
export const VOLUMETRIC: Record<DavidSceneId, Volumetric> = {
  office: {
    cones: { bulb: 'Bombilla', surface: 'Mesa_clara', color: '#ffe6c2', opacity: 0.7, radius: 0.5 },
    haze: { color: '#dcc3d3', near: 18, far: 75 },
  },
  synthwave: {},
}

export const createHaze = (haze: NonNullable<Volumetric['haze']>): Fog =>
  new Fog(new Color(haze.color), haze.near, haze.far)
