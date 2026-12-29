/**
 * El lienzo es fijo (toda la pantalla) y el personaje "vive" en una sección:
 * su suelo es una línea de esa sección, a `ratio` de su altura. Al hacer
 * scroll la línea se mueve y el personaje con ella, como si fuera contenido.
 *
 * Devuelve esa línea en coordenadas normalizadas del lienzo (NDC: 1 arriba,
 * −1 abajo); RunnerController la proyecta al plano del personaje.
 */
export const groundNdc = (section: Element | null, stage: Element | null, ratio: number): number => {
  const c = stage?.getBoundingClientRect()
  if (!c || c.height === 0) return 1 - ratio * 2
  const s = section?.getBoundingClientRect() ?? c
  const y = s.top + s.height * ratio - c.top
  return 1 - (y / c.height) * 2
}

/** Centro horizontal de un elemento en NDC del lienzo (0 si no se puede medir). */
export const centerNdc = (el: Element | null, stage: Element | null): number => {
  const c = stage?.getBoundingClientRect()
  const r = el?.getBoundingClientRect()
  if (!c || !r || c.width === 0) return 0
  return ((r.left + r.width / 2 - c.left) / c.width) * 2 - 1
}

/**
 * Zona en la que flota el personaje (hero o sección de destino), en NDC del
 * lienzo: punto de reposo (`x` null = RUNNER.startX, con los pies en
 * `ground`; si no, centro del cuerpo en (x, ground)), bordes de la sección
 * (no se sale de ellos) y si es la zona actual.
 */
export interface ZoneRead {
  readonly x: number | null
  readonly ground: number
  readonly top: number
  readonly bottom: number
  readonly active: boolean
}

/** Lo que el personaje necesita saber de la página en cada frame. */
export interface StageRead {
  readonly hero: ZoneRead
  readonly drop: ZoneRead
}

/** Hero: reposo con los pies a `ground` de su altura; siempre disponible. */
export const readHero = (hero: Element | null, stage: Element | null, ground: number): ZoneRead => ({
  x: null,
  ground: groundNdc(hero, stage, ground),
  top: groundNdc(hero, stage, 0),
  bottom: groundNdc(hero, stage, 1),
  active: true,
})

/**
 * Sección de destino: activa cuando su borde superior pasa `activeAt` de la
 * pantalla y aún no ha salido por arriba. Reposo en su `anchor` (o en ella).
 */
export const readDrop = (
  section: Element | null,
  anchor: Element | null,
  stage: Element | null,
  ground: number,
  activeAt: number,
): ZoneRead => {
  const c = stage?.getBoundingClientRect()
  const s = section?.getBoundingClientRect()
  if (!c || !s || c.height === 0) return { x: 0, ground: -1, top: -1, bottom: -1, active: false }
  const active = s.top - c.top <= activeAt * c.height && s.bottom > c.top
  const at = anchor ?? section
  const edges = { top: groundNdc(section, stage, 0), bottom: groundNdc(section, stage, 1) }
  return { x: centerNdc(at, stage), ground: groundNdc(at, stage, ground), ...edges, active }
}

/** Elemento de una sección por id, resuelto una vez (el lienzo se monta tras el load). */
export const findSection = (id: string): HTMLElement | null =>
  typeof document === 'undefined' ? null : document.getElementById(id)
