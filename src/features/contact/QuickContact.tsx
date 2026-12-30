import { useCallback, useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import type { CtaContent } from '@/content/site'
import { LINK_VARIANTS } from '@/components/ui/SafeLink'
import { cx } from '@/lib/cx'
import { QuickForm } from './QuickForm'

interface QuickContactProps {
  /** Destino sin JavaScript (o con Ctrl/⌘ + clic): el formulario completo. */
  readonly href: string
  readonly content: CtaContent
  readonly children: ReactNode
}

/** Círculo de recorte con centro en el botón (--ox, --oy): de 0 a cubrir el panel. */
const clip = (open: boolean): string => `circle(${open ? '150%' : '0px'} at var(--ox, 100%) var(--oy, 100%))`

/**
 * Botón del hero que despliega, en una burbuja que crece desde él mismo, el
 * formulario rápido (QuickForm) sobre el violeta de la lámina. Sigue siendo un
 * enlace a #contacto: sin JavaScript, o abriendo en otra pestaña, lleva al
 * formulario completo. El formulario se monta al abrir por primera vez (el
 * widget de Turnstile no carga en el hero si nadie lo pide) y conserva lo
 * escrito al cerrar. Escape o "Cerrar" lo recogen y devuelven el foco al botón.
 * Con reduced-motion aparece sin animación.
 */
export function QuickContact({ href, content, children }: QuickContactProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const trigger = useRef<HTMLAnchorElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const first = useRef<HTMLInputElement>(null)
  const focusFrame = useRef(0)

  const show = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    event.stopPropagation() // Lenis (anchors) navegaría igualmente a #contacto
    const from = trigger.current?.getBoundingClientRect()
    const box = panel.current?.getBoundingClientRect()
    if (from && box && panel.current) {
      panel.current.style.setProperty('--ox', `${from.left + from.width / 2 - box.left}px`)
      panel.current.style.setProperty('--oy', `${from.top + from.height / 2 - box.top}px`)
    }
    setMounted(true)
    setOpen(true)
    focusFrame.current = requestAnimationFrame(() => first.current?.focus({ preventScroll: true }))
  }
  const hide = useCallback(() => {
    cancelAnimationFrame(focusFrame.current) // si se cierra antes, que no robe el foco al botón
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }, [])

  // Escape la recoge mientras está abierta.
  useEffect(() => {
    if (!open) return
    const onKey = (event: globalThis.KeyboardEvent) => event.key === 'Escape' && hide()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, hide])

  return (
    <div className="relative">
      <a ref={trigger} href={href} onClick={show} aria-expanded={open} aria-controls={id} className={cx(LINK_VARIANTS.primary, 'group gap-2')}>
        {children}
      </a>
      <div
        ref={panel}
        id={id}
        role="dialog"
        aria-modal="false"
        aria-labelledby={`${id}-title`}
        inert={!open}
        style={{ clipPath: clip(open) }}
        className={cx(
          'absolute bottom-0 left-0 z-20 flex max-h-[calc(100svh-var(--spacing-header)-2rem)] w-[min(34rem,calc(100vw-2*var(--spacing-gutter)))] flex-col gap-5 overflow-y-auto rounded-[2rem] bg-plate p-6 text-white shadow-[0_30px_80px_rgb(66_4_184/0.35)] md:right-0 md:left-auto md:p-8',
          'duration-700 ease-out-expo motion-reduce:transition-none',
          // Al abrir, visible desde el primer fotograma (para poder enfocar); al cerrar, oculta al acabar el recorte.
          open ? 'visible transition-[clip-path]' : 'invisible transition-[clip-path,visibility]',
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p id={`${id}-title`} className="text-title font-semibold">{content.quick.title}</p>
            <p className="text-body text-white/75">{content.quick.intro}</p>
          </div>
          <button type="button" onClick={hide} aria-label={content.quick.close} className="grid size-10 shrink-0 place-items-center rounded-full border border-white/35 text-lg hover:bg-white hover:text-plate">
            <span aria-hidden="true">×</span>
          </button>
        </div>
        {mounted && <QuickForm content={content.form} firstRef={first} />}
        <a href={href} onClick={() => setOpen(false)} className="self-start text-caption text-white/80 underline underline-offset-4 hover:text-white">
          {content.quick.full}
        </a>
      </div>
    </div>
  )
}
