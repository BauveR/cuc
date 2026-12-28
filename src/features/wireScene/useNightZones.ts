import { ScrollTrigger, useGSAP } from '@/lib/gsap'
import { setNight } from './sceneTheme'

/** Secciones que ponen la escena de noche (Section tone="night"). */
export const NIGHT_ZONE = '[data-tone="night"]'

/**
 * Noche mientras una zona cruza la franja central de la pantalla
 * (del 60 % al 40 % del alto): la sección ya llena casi toda la vista y
 * apenas asoman las vecinas. Sin animación propia: el fundido lo hacen el
 * CSS (transiciones, anuladas con reduced-motion) y WireWorld.
 */
export const useNightZones = (): void => {
  useGSAP(() => {
    const active = new Set<Element>()
    document.querySelectorAll(NIGHT_ZONE).forEach((zone) =>
      ScrollTrigger.create({
        trigger: zone,
        start: 'top 60%',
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
