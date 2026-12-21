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

/** Sección en la que cae: su suelo (NDC) y si ya está en su sitio. */
export interface DropRead {
  readonly ground: number
  readonly active: boolean
}

/** Lo que el personaje necesita saber de la página en cada frame. */
export interface StageRead {
  /** Suelo del hero en NDC del lienzo (fijo mientras corre al fondo). */
  readonly ground: number
  /** Suelo del hero sin fijar: sigue al hero como contenido (tras volver). */
  readonly home: number
  /** Progreso de la salida del hero hacia el fondo (0…1). */
  readonly exit: number
  readonly drop: DropRead
}

/**
 * Hero: el suelo se queda quieto mientras corre al fondo (pinAt = inicio de
 * la salida). Sin animación (`pin` false) no corre: el suelo sigue al hero.
 */
export const readHero = (
  hero: Element | null,
  stage: Element | null,
  ground: number,
  exit: { readonly start: number; readonly end: number },
  pin = true,
): Omit<StageRead, 'drop'> => ({
  ground: groundNdc(hero, stage, ground, pin ? exit.start : Infinity),
  home: groundNdc(hero, stage, ground),
  exit: scrollProgress(hero, exit.start, exit.end),
})

/**
 * Sección de destino: activa cuando su borde superior pasa `activeAt` de la
 * pantalla y aún no ha salido por arriba. Suelo en su `anchor` (o en ella).
 */
export const readDrop = (
  section: Element | null,
  anchor: Element | null,
  stage: Element | null,
  ground: number,
  activeAt: number,
): DropRead => {
  const c = stage?.getBoundingClientRect()
  const s = section?.getBoundingClientRect()
  if (!c || !s || c.height === 0) return { ground: -1, active: false }
  const active = s.top - c.top <= activeAt * c.height && s.bottom > c.top
  return { ground: groundNdc(anchor ?? section, stage, ground), active }
}

/** Elemento de una sección por id, resuelto una vez (el lienzo se monta tras el load). */
export const findSection = (id: string): HTMLElement | null =>
  typeof document === 'undefined' ? null : document.getElementById(id)
