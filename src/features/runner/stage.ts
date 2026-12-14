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

/** Elemento de una sección por id, resuelto una vez (el lienzo se monta tras el load). */
export const findSection = (id: string): HTMLElement | null =>
  typeof document === 'undefined' ? null : document.getElementById(id)
