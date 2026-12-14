/**
 * El lienzo es fijo (toda la pantalla) y el personaje "vive" en una sección:
 * su suelo es una línea de esa sección, a `ratio` de su altura. Al hacer
 * scroll la línea se mueve y el personaje con ella, como si fuera contenido.
 *
 * Devuelve esa línea en coordenadas normalizadas del lienzo (NDC: 1 arriba,
 * −1 abajo); RunnerController la proyecta al plano del personaje.
 */
export const groundNdc = (section: Element | null, stage: Element | null, ratio: number, pinAt = Infinity): number => {
  const c = stage?.getBoundingClientRect()
  if (!c || c.height === 0) return 1 - ratio * 2
  const s = section?.getBoundingClientRect() ?? c
  // pinAt: a partir de esa fracción scrolleada el suelo deja de subir.
  const top = Math.max(s.top, -pinAt * s.height)
  const y = top + s.height * ratio - c.top
  return 1 - (y / c.height) * 2
}

/** Progreso 0…1 entre dos fracciones scrolleadas de la sección. */
export const scrollProgress = (section: Element | null, start: number, end: number): number => {
  const s = section?.getBoundingClientRect()
  if (!s || s.height === 0) return 0
  const scrolled = -s.top / s.height
  return Math.min(1, Math.max(0, (scrolled - start) / (end - start)))
}

/** Lo que el personaje necesita saber de la página en cada frame. */
export interface StageRead {
  /** Suelo en NDC del lienzo. */
  readonly ground: number
  /** Progreso de la salida del hero hacia el fondo (0…1). */
  readonly exit: number
}

/** Hero: el suelo se queda quieto mientras corre al fondo (pinAt = inicio de la salida). */
export const readHero = (
  hero: Element | null,
  stage: Element | null,
  ground: number,
  exit: { readonly start: number; readonly end: number },
): StageRead => ({
  ground: groundNdc(hero, stage, ground, exit.start),
  exit: scrollProgress(hero, exit.start, exit.end),
})

/** Elemento de una sección por id, resuelto una vez (el lienzo se monta tras el load). */
export const findSection = (id: string): HTMLElement | null =>
  typeof document === 'undefined' ? null : document.getElementById(id)
