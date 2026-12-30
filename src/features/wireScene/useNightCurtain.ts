import type { RefObject } from 'react'
import { ScrollTrigger, gsap, useGSAP } from '@/lib/gsap'
import { NIGHT_ZONE } from './useNightZones'

/** Alto del degradado azul → papel, en fracción del alto de pantalla. */
export const CURTAIN = { fade: 0.3 } as const

/**
 * Máscara de la capa de papel: transparente por encima de `seam` (px desde
 * arriba, el borde de la sección noche) y opaca `fade` px más abajo. El papel
 * queda bajo el borde y nunca tapa el contenido de la sección.
 */
export const curtainMask = (seam: number, fade: number): string =>
  `linear-gradient(to bottom, transparent ${seam.toFixed(1)}px, #000 ${(seam + fade).toFixed(1)}px)`

const HIDDEN = 'linear-gradient(transparent, transparent)'
const FULL = 'none'

/**
 * Cortinilla al salir de la noche: en vez de fundirse de golpe, el papel sube
 * desde abajo pegado al borde inferior de la última sección noche, con el
 * borde difuminado (degradado), mientras ese borde va del pie de la pantalla
 * al 40 % del alto (donde termina la noche, ver useNightZones). Después el
 * fondo ya es papel y la capa no se distingue; hacia arriba baja y vuelve el
 * azul. Va bajo las líneas, que siguen viéndose. Con reduced-motion no se usa.
 */
export const useNightCurtain = (curtain: RefObject<HTMLElement | null>): void => {
  useGSAP(() => {
    const el = curtain.current
    if (!el) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const exits = [...document.querySelectorAll<HTMLElement>(NIGHT_ZONE)].filter(
        (zone) => !zone.nextElementSibling?.matches(NIGHT_ZONE),
      )
      const set = (mask: string): void => {
        el.style.maskImage = mask
        el.style.setProperty('-webkit-mask-image', mask) // Safari < 15.4
      }
      for (const zone of exits) {
        ScrollTrigger.create({
          trigger: zone,
          start: 'bottom bottom',
          end: 'bottom 40%',
          onUpdate: () => set(curtainMask(zone.getBoundingClientRect().bottom, window.innerHeight * CURTAIN.fade)),
          onLeave: () => set(FULL),
          onLeaveBack: () => set(HIDDEN),
          onRefresh: ({ progress }) => {
            if (progress >= 1) set(FULL)
            else if (progress <= 0) set(HIDDEN)
          },
        })
      }
    })
  })
}
