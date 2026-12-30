import { useRef } from 'react'
import { Heading } from '@/components/ui/Heading'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type SiteContent } from '@/content/site'
import { ContactForm } from '@/features/contact/ContactForm'
import { IMAGES } from '@/features/media/images'
import { ResponsiveImage } from '@/features/media/ResponsiveImage'
import { useWidthFromHeight } from '@/hooks/useWidthFromHeight'

const TITLE_ID = 'cta-title'
const { width, height } = IMAGES.plate

interface ClosingSectionProps {
  readonly cta: SiteContent['cta']
  /** Opciones de servicio del formulario. */
  readonly services: SiteContent['services']['items']
  readonly imageAlt: string
}

/**
 * Cierre: la llamada a la acción con el formulario (destino de "#contacto").
 * La propuesta de valor va antes, en su propia sección (TrustSection).
 * - Izquierda: la lámina entera (sin recortar ni esquinas redondeadas), con el
 *   mismo alto que la columna del formulario en ≥ lg: su ancho sale de ese
 *   alto y de su proporción (useWidthFromHeight).
 * - Derecha, junto a ella: titular, entradilla y formulario.
 * Móvil/tablet: imagen arriba y el formulario debajo.
 */
export function ClosingSection({ cta, services, imageAlt }: ClosingSectionProps) {
  const formRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)
  useWidthFromHeight(formRef, imageRef, width / height, '(min-width: 1024px)')

  return (
    <Section id={SECTION_IDS.contact} labelledBy={TITLE_ID}>
      <div className="flex flex-col gap-stack lg:flex-row lg:items-start lg:gap-gutter">
        <div ref={imageRef} className="lg:w-(--linked-width) lg:shrink-0">
          <ResponsiveImage id="plate" alt={imageAlt} sizes="(min-width: 1024px) 40vw, 100vw" />
        </div>

        <div ref={formRef} className="flex min-w-0 flex-1 flex-col gap-stack">
          <Heading id={TITLE_ID} eyebrow={cta.eyebrow} title={cta.title} intro={cta.intro} />
          <div data-entrance>
            <ContactForm content={cta.form} services={services} />
          </div>
        </div>
      </div>
    </Section>
  )
}
