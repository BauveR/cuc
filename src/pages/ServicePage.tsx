import { useEffect } from 'react'
import { Heading } from '@/components/ui/Heading'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type RelatedSection, type ServicePage as Page, type SiteContent } from '@/content/site'
import { IntegrationsSection } from '@/sections/IntegrationsSection'
import { ProcessSection } from '@/sections/ProcessSection'
import { SectorsSection } from '@/sections/SectorsSection'
import { SeoSection } from '@/sections/SeoSection'
import { ClosingSection } from '@/sections/ClosingSection'
import { TrustSection } from '@/sections/TrustSection'
import { WhySection } from '@/sections/WhySection'

const TITLE_ID = 'service-title'

interface ServicePageProps {
  readonly content: SiteContent
  readonly page: Page
}

/** Sección de la home reutilizada en la página de un servicio. */
function Related({ id, content }: { readonly id: RelatedSection; readonly content: SiteContent }) {
  if (id === 'why') return <WhySection content={content.why} imageAlt={content.media.fishes} />
  if (id === 'seo') return <SeoSection content={content.seo} />
  if (id === 'integrations') return <IntegrationsSection content={content.integrations} />
  return <SectorsSection content={content.sectors} media={content.media} />
}

/**
 * Página de un servicio (/seo-local…): cabecera con el servicio como único
 * h1 y, debajo, contenido de la home: sus secciones relacionadas, Proceso,
 * Confianza y el cierre. Título y descripción llegan ya en el HTML (build);
 * aquí se repiten para el servidor de desarrollo.
 */
export function ServicePage({ content, page }: ServicePageProps) {
  const service = content.services.items.find((s) => s.id === page.id)

  useEffect(() => {
    document.title = page.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.description)
  }, [page])

  return (
    <>
      <Section id={SECTION_IDS.service} labelledBy={TITLE_ID} className="pt-[calc(var(--spacing-section)*1.5)]">
        <Heading
          id={TITLE_ID}
          level={1}
          eyebrow={service?.name ?? content.services.eyebrow}
          title={service?.claim ?? page.title}
          intro={service?.description ?? page.description}
        />
      </Section>
      {page.related.map((id) => (
        <Related key={id} id={id} content={content} />
      ))}
      <ProcessSection content={content.process} />
      <TrustSection content={content.trust} />
      <ClosingSection cta={content.cta} services={content.services.items} imageAlt={content.media.plate} />
    </>
  )
}
