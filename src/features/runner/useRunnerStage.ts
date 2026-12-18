import { useCallback, useState, type RefObject } from 'react'
import { RUNNER } from './runner.config'
import { findSection, readDrop, readHero, type StageRead } from './stage'

const { hero: HERO, drops, exit } = RUNNER
const [DROP] = drops

interface RunnerStage {
  /** Sección del hero y de destino (para pausar fuera de pantalla y medir el puntero). */
  readonly hero: RefObject<HTMLElement | null>
  readonly drop: RefObject<HTMLElement | null>
  /** Se llama en cada frame: suelos, progreso de salida y destino activo. */
  readonly read: () => StageRead
}

/**
 * Localiza las secciones del viaje (una vez: el lienzo se monta tras el
 * load, con la página ya pintada) y lee su posición respecto al lienzo.
 * `animated` false (reduced-motion): sin carrera al fondo, el suelo del hero
 * sigue al scroll.
 */
export const useRunnerStage = (stage: RefObject<HTMLElement | null>, animated: boolean): RunnerStage => {
  const [els] = useState(() => {
    const drop = findSection(DROP.id)
    return { hero: findSection(HERO.id), drop, anchor: drop?.querySelector(DROP.anchor) ?? null }
  })
  const [hero] = useState(() => ({ current: els.hero }))
  const [drop] = useState(() => ({ current: els.drop }))

  const read = useCallback(
    (): StageRead => ({
      ...readHero(els.hero, stage.current, HERO.ground, exit, animated),
      drop: readDrop(els.drop, els.anchor, stage.current, DROP.ground, DROP.activeAt),
    }),
    [els, stage, animated],
  )
  return { hero, drop, read }
}
