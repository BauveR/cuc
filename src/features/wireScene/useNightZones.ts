import { ScrollTrigger, useGSAP } from '@/lib/gsap'
import { setNight } from './sceneTheme'

/** Secciones que ponen la escena de noche (Section tone="night"). */
export const NIGHT_ZONE = '[data-tone="night"]'

/**
 * Noche desde que una zona asoma por abajo hasta que su final cruza el 40 %
 * del alto: la zona tiene fondo sólido, así que su texto ya sale claro al
 * entrar (justo tras la escena 3D, que es opaca). Sin animación propia: el fundido lo hacen el
 * CSS (transiciones, anuladas con reduced-motion) y WireWorld.
 */
export const useNightZones = (): void => {
  useGSAP(() => {
    const active = new Set<Element>()
    document.querySelectorAll(NIGHT_ZONE).forEach((zone) =>
      ScrollTrigger.create({
        trigger: zone,
        start: 'top bottom',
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
