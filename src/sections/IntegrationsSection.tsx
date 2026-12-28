import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type SiteContent } from '@/content/site'
import { ScrubSceneStage } from '@/features/davidScene/ScrubSceneStage'
import { IntegrationsGlass } from './IntegrationsGlass'

const TITLE_ID = 'integrations-title'

interface IntegrationsSectionProps {
  readonly content: SiteContent['integrations']
}

/**
 * Escena 3D a pantalla completa que avanza con el scroll (ScrubSceneStage) y,
 * encima, titular y herramientas por categoría en tarjetas de cristal que
 * van apareciendo (IntegrationsGlass).
 */
export function IntegrationsSection({ content }: IntegrationsSectionProps) {
  return (
    <Section id={SECTION_IDS.integrations} labelledBy={TITLE_ID} tone="surface" bleed>
      <ScrubSceneStage>
        <IntegrationsGlass content={content} titleId={TITLE_ID} />
      </ScrubSceneStage>
    </Section>
  )
}
