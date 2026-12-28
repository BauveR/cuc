/**
 * Tema de la escena (fuera de React, como scrollState): «noche» mientras una
 * sección con tone="night" ocupa la pantalla. Lo escribe useNightZones y lo leen:
 * - el CSS, vía <html data-scene="night"> (fondo, texto de la sección);
 * - WireWorld, que funde líneas y niebla hacia el azul y el blanco.
 */
type Listener = () => void

const listeners = new Set<Listener>()

export const sceneTheme = { night: false }

export const setNight = (night: boolean): void => {
  if (sceneTheme.night === night) return
  sceneTheme.night = night
  if (night) document.documentElement.setAttribute('data-scene', 'night')
  else document.documentElement.removeAttribute('data-scene')
  listeners.forEach((listener) => listener())
}

/** Avisa de cada cambio de tema (para pedir frames al lienzo). Devuelve la baja. */
export const onSceneTheme = (listener: Listener): (() => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
