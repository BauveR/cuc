import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type SiteContent } from '@/content/site'
import { ScrubSceneStage } from '@/features/davidScene/ScrubSceneStage'
import { ServicesGlass } from './ServicesGlass'

const TITLE_ID = 'services-title'

interface ServicesSectionProps {
  readonly content: SiteContent['services']
  /** Página de cada servicio: la afirmación enlaza a ella. */
  readonly pages: SiteContent['pages']
}

/**
 * Los servicios contratables sobre la escena 3D a pantalla completa que avanza
 * con el scroll (ScrubSceneStage): titular y un servicio por tarjeta de
 * cristal, que van apareciendo (ServicesGlass).
 */
export function ServicesSection({ content, pages }: ServicesSectionProps) {
  return (
    <Section id={SECTION_IDS.services} labelledBy={TITLE_ID} tone="surface" bleed>
      <ScrubSceneStage>
        <ServicesGlass content={content} pages={pages} titleId={TITLE_ID} />
      </ScrubSceneStage>
    </Section>
  )
}
