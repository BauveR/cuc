import { useEffect, useState, type RefObject } from 'react'

/**
 * true en cuanto `target` está a menos de `margin` del viewport (y se queda
 * en true: es para precargar una vez, no para pausar). Sin IntersectionObserver,
 * true directamente (mejor cargar que no mostrar nunca).
 */
const supported = (): boolean => typeof IntersectionObserver !== 'undefined'

export const useNearViewport = (target: RefObject<Element | null>, margin = '100% 0px'): boolean => {
  const [near, setNear] = useState(() => !supported())

  useEffect(() => {
    const el = target.current
    if (near || !el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setNear(true)
      },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [target, margin, near])

  return near
}
