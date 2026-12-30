import { ScrollTrigger, useGSAP } from '@/lib/gsap'
import { setNight } from './sceneTheme'

/** Secciones que ponen la escena de noche (Section tone="night"). */
export const NIGHT_ZONE = '[data-tone="night"]'

/**
 * Noche desde una pantalla antes de que la zona asome por abajo hasta que su
 * final cruza el 40 % del alto. La zona es transparente (se ven las líneas
 * blancas del fondo), así que el fundido del fondo (0,7 s) tiene que haber
 * terminado al entrar: empieza mientras la escena 3D de Servicios, opaca y
 * fija, aún tapa toda la vista. Sin animación propia: el fundido lo hacen el
 * CSS (transiciones, anuladas con reduced-motion) y WireWorld.
 */
export const useNightZones = (): void => {
  useGSAP(() => {
    const active = new Set<Element>()
    document.querySelectorAll(NIGHT_ZONE).forEach((zone) =>
      ScrollTrigger.create({
        trigger: zone,
        start: 'top 200%',
        end: 'bottom 40%',
        onToggle: ({ isActive }) => {
          if (isActive) active.add(zone)
          else active.delete(zone)
          setNight(active.size > 0)
        },
      }),
    )
    return () => setNight(false)
  })
}
