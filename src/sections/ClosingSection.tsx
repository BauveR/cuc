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
 * - Derecha, pegado a ella: un panel macizo del violeta de la lámina
 *   (bg-plate) con titular, entradilla y formulario: el formulario nace de la
 *   imagen. En móvil, el panel va justo debajo.
 * Móvil/tablet: imagen arriba y el formulario debajo.
 */
export function ClosingSection({ cta, services, imageAlt }: ClosingSectionProps) {
  const formRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)
  useWidthFromHeight(formRef, imageRef, width / height, '(min-width: 1024px)')

  return (
    <Section id={SECTION_IDS.contact} labelledBy={TITLE_ID}>
      <div className="flex flex-col lg:flex-row lg:items-start">
        <div ref={imageRef} className="relative lg:w-(--linked-width) lg:shrink-0">
          <ResponsiveImage id="plate" alt={imageAlt} sizes="(min-width: 1024px) 40vw, 100vw" />
          {/* Tapa el filete claro del escaneo con el mismo violeta: la unión con el panel no se nota. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_8px_var(--color-plate)]" />
        </div>

        <div ref={formRef} className="flex min-w-0 flex-1 flex-col gap-stack bg-plate p-6 text-white md:p-10 lg:p-12">
          <Heading id={TITLE_ID} eyebrow={cta.eyebrow} title={cta.title} intro={cta.intro} inverse />
          <div data-entrance>
            <ContactForm content={cta.form} services={services} />
          </div>
        </div>
      </div>
    </Section>
  )
}
