import { useRef } from 'react'
import { RevealText } from '@/components/RevealText/RevealText'
import { SafeLink } from '@/components/ui/SafeLink'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type HeroContent } from '@/content/site'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useScrollFade } from '@/hooks/useScrollFade'

const TITLE_ID = 'intro-title'

interface IntroSectionProps {
  readonly content: HeroContent
}

/**
 * Claim principal (único h1), directamente sobre el vídeo: estilo editorial.
 * - Texto claro sobre el scrim del vídeo (degradado de tinta, fijo con él:
 *   vive en HeroVideo) → contraste AA con cualquier fotograma (tokens.test).
 * - Al hacer scroll el bloque se funde y sube (useScrollFade): desaparece
 *   antes de salir de la zona oscura del scrim.
 * - Titular a gran escala en dos pesos (afirmación + remate ligero): jerarquía
 *   sin bajar el contraste, como haría un gris sobre vídeo.
 * - Fila inferior partida: entradilla a la izquierda, CTA a la derecha.
 * El h1 lleva el texto completo para lectores (sr-only); las líneas visibles
 * se animan por separado y van aria-hidden.
 */
export function IntroSection({ content }: IntroSectionProps) {
  const blockRef = useRef<HTMLDivElement>(null)
  useScrollFade(blockRef, !usePrefersReducedMotion())

  return (
    <Section
      id={SECTION_IDS.intro}
      labelledBy={TITLE_ID}
      tone="transparent"
      // El bloque llega justo al borde inferior del recuadro del vídeo (que acaba
      // a un gutter del viewport visible: 100svh − gutter). La sección empieza
      // bajo el header y mide 100lvh → sobran lvh − svh + header + gutter.
      className="flex min-h-lvh flex-col justify-end pb-[calc(100lvh-100svh+var(--spacing-header)+var(--spacing-gutter))]!"
    >
      <div ref={blockRef} className="flex flex-col gap-6 px-gutter pb-gutter text-on-inverse md:gap-8 md:px-8 md:pb-8">
        <p className="inline-flex items-center gap-2 self-start border border-on-inverse/30 bg-inverse/70 px-2.5 py-1 text-caption font-medium tracking-[0.14em] uppercase">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-on-inverse" />
          {content.eyebrow}
        </p>

        <h1 id={TITLE_ID} className="text-hero break-words">
          <span className="sr-only">{`${content.title} ${content.titleAccent}`}</span>
          <span aria-hidden="true">
            <RevealText as="span" className="block font-semibold">
              {content.title}
            </RevealText>
            <RevealText as="span" className="block font-light">
              {content.titleAccent}
            </RevealText>
          </span>
        </h1>

        <div className="flex flex-col gap-6 border-t border-on-inverse/25 pt-6 md:flex-row md:items-end md:justify-between">
          <p className="max-w-xs text-lead">{content.lead}</p>
          <div className="flex flex-wrap gap-3">
            <SafeLink href={content.primaryCta.href} variant="inverse" className="group gap-2">
              {content.primaryCta.label}
              <span aria-hidden="true" className="transition-transform duration-300 ease-out-expo group-hover:translate-x-1">
                →
              </span>
            </SafeLink>
            <SafeLink href={content.secondaryCta.href} variant="inverseOutline">
              {content.secondaryCta.label}
            </SafeLink>
          </div>
        </div>
      </div>
    </Section>
  )
}
