import { useEffect, useState, type RefObject } from 'react'

const supported = (): boolean => typeof IntersectionObserver !== 'undefined'

/**
 * true mientras `target` asoma en el viewport (entra y sale: sirve para
 * pausar animaciones fuera de pantalla). Sin IntersectionObserver, true.
 */
export const useInViewport = (target: RefObject<Element | null>): boolean => {
  const [inView, setInView] = useState(() => !supported())

  useEffect(() => {
    const el = target.current
    if (!el || !supported()) return
    const io = new IntersectionObserver((entries) => {
      const last = entries.at(-1)
      if (last) setInView(last.isIntersecting)
    })
    io.observe(el)
    return () => io.disconnect()
  }, [target])

  return inView
}
