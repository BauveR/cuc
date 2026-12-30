import type { SiteContent } from '@/content/site'
import { CasesSection } from '@/sections/CasesSection'
import { IntroSection } from '@/sections/IntroSection'
import { PlansSection } from '@/sections/PlansSection'
import { ProcessSection } from '@/sections/ProcessSection'
import { SectorsSection } from '@/sections/SectorsSection'
import { SeoSection } from '@/sections/SeoSection'
import { ClosingSection } from '@/sections/ClosingSection'
import { TrustSection } from '@/sections/TrustSection'
import { ServicesSection } from '@/sections/ServicesSection'
import { WhySection } from '@/sections/WhySection'

interface HomeProps {
  readonly content: SiteContent
}

/**
 * Home: compone las secciones en orden a partir del contenido tipado.
 * Integraciones no se muestra de momento (se recolocará); sigue en las
 * páginas de servicio que la piden.
 */
export function Home({ content }: HomeProps) {
  const { media } = content
  return (
    <>
      <IntroSection content={content.hero} cta={content.cta} />
      <SeoSection content={content.seo} />
      <WhySection content={content.why} imageAlt={media.fishes} />
      <ServicesSection content={content.services} pages={content.pages} />
      <PlansSection content={content.plans} />
      <ProcessSection content={content.process} />
      <SectorsSection content={content.sectors} media={media} />
      <CasesSection content={content.cases} image={{ id: 'team', alt: media.team }} />
      <TrustSection content={content.trust} />
      <ClosingSection cta={content.cta} services={content.services.items} imageAlt={content.media.plate} />
    </>
  )
}
