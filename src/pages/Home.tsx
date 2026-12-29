import type { SiteContent } from '@/content/site'
import { CasesSection } from '@/sections/CasesSection'
import { CtaSection } from '@/sections/CtaSection'
import { IntegrationsSection } from '@/sections/IntegrationsSection'
import { IntroSection } from '@/sections/IntroSection'
import { ProcessSection } from '@/sections/ProcessSection'
import { SectorsSection } from '@/sections/SectorsSection'
import { SeoSection } from '@/sections/SeoSection'
import { TrustSection } from '@/sections/TrustSection'
import { ServicesSection } from '@/sections/ServicesSection'
import { WhySection } from '@/sections/WhySection'

interface HomeProps {
  readonly content: SiteContent
}

/** Home: compone las secciones en orden a partir del contenido tipado. */
export function Home({ content }: HomeProps) {
  const { media } = content
  return (
    <>
      <IntroSection content={content.hero} />
      <ServicesSection content={content.services} pages={content.pages} />
      <SeoSection content={content.seo} />
      <WhySection content={content.why} imageAlt={media.mirror} />
      <IntegrationsSection content={content.integrations} />
      <ProcessSection content={content.process} />
      <SectorsSection content={content.sectors} media={media} />
      <CasesSection content={content.cases} image={{ id: 'team', alt: media.team }} />
      <TrustSection content={content.trust} />
      <CtaSection content={content.cta} />
    </>
  )
}
