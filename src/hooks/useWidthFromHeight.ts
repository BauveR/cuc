import { useEffect, type RefObject } from 'react'

/** Variable CSS (en px) con el ancho calculado; la pieza la usa en su clase. */
export const WIDTH_VAR = '--linked-width'

/**
 * Ancho que corresponde a `ratio` (ancho / alto) para el alto actual de
 * `source`, escrito en `target` como WIDTH_VAR. Sirve para que una imagen
 * ocupe exactamente el alto de la columna vecina sin recortarse: el ancho
 * depende del alto, y eso CSS no lo resuelve en una fila de grid o flex.
 * Solo mientras `query` coincide; si no, quita la variable.
 */
export const useWidthFromHeight = (
  source: RefObject<HTMLElement | null>,
  target: RefObject<HTMLElement | null>,
  ratio: number,
  query: string,
): void => {
  useEffect(() => {
    const from = source.current
    const to = target.current
    if (!from || !to) return
    const media = window.matchMedia(query)
    const update = (): void => {
      if (media.matches) to.style.setProperty(WIDTH_VAR, `${(from.offsetHeight * ratio).toFixed(1)}px`)
      else to.style.removeProperty(WIDTH_VAR)
    }
    const observer = new ResizeObserver(update)
    observer.observe(from)
    media.addEventListener('change', update)
    update()
    return () => {
      observer.disconnect()
      media.removeEventListener('change', update)
      to.style.removeProperty(WIDTH_VAR)
    }
  }, [source, target, ratio, query])
}
