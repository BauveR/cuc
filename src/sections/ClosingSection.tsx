import { Card } from '@/components/ui/Card'
import { Heading } from '@/components/ui/Heading'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type SiteContent } from '@/content/site'
import { ContactForm } from '@/features/contact/ContactForm'
import { ResponsiveImage } from '@/features/media/ResponsiveImage'

const TITLE_ID = 'trust-title'
const CTA_TITLE_ID = 'cta-title'

interface ClosingSectionProps {
  readonly trust: SiteContent['trust']
  readonly cta: SiteContent['cta']
  /** Opciones de servicio del formulario. */
  readonly services: SiteContent['services']['items']
  readonly imageAlt: string
}

/**
 * Cierre: Confianza + Empecemos en una sola sección (destino de "#contacto").
 * - Izquierda: la lámina, fija al hacer scroll en ≥ lg, con el titular de
 *   Confianza encima en blanco (degradado oscuro arriba para el contraste);
 *   a la altura de la pantalla, recortada por abajo si hace falta.
 * - Derecha, fluyendo junto a ella: los cuatro compromisos y, debajo, la
 *   llamada a la acción con el formulario de contacto.
 * Móvil/tablet: imagen con titular arriba y el resto apilado.
 */
export function ClosingSection({ trust, cta, services, imageAlt }: ClosingSectionProps) {
  return (
    <Section id={SECTION_IDS.contact} labelledBy={TITLE_ID}>
      <div className="grid gap-stack lg:grid-cols-12 lg:items-start lg:gap-gutter">
        <div className="relative overflow-hidden rounded-2xl lg:sticky lg:top-[calc(var(--spacing-header)+var(--spacing-stack))] lg:col-span-5">
          <ResponsiveImage
            id="plate"
            alt={imageAlt}
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="lg:h-[calc(100svh-var(--spacing-header)-2*var(--spacing-stack))] lg:object-top"
          />
          <div className="absolute inset-x-0 top-0 bg-linear-to-b from-inverse/60 to-transparent p-6 pb-24 text-white md:p-8 md:pb-32 [&_p]:text-white/85">
            <Heading id={TITLE_ID} eyebrow={trust.eyebrow} title={trust.title} inverse />
          </div>
        </div>

        <div className="flex flex-col gap-section lg:col-span-7">
          <ul className="grid gap-x-gutter gap-y-stack md:grid-cols-2">
            {trust.items.map((point) => (
              <li key={point.id} data-entrance className="flex">
                <Card title={point.title} className="w-full">
                  <p className="text-lead text-ink-muted">{point.description}</p>
                </Card>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-stack border-t border-ink pt-stack">
            <Heading id={CTA_TITLE_ID} eyebrow={cta.eyebrow} title={cta.title} intro={cta.intro} />
            <div data-entrance>
              <ContactForm content={cta.form} services={services} />
            </div>
          </div>
        </div>
      </div>
    </Section>
  )
}
