import { useRef } from 'react'
import { RevealText } from '@/components/RevealText/RevealText'
import { SafeLink } from '@/components/ui/SafeLink'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type CtaContent, type HeroContent } from '@/content/site'
import { QuickContact } from '@/features/contact/QuickContact'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useScrollFade } from '@/hooks/useScrollFade'

const TITLE_ID = 'intro-title'

interface IntroSectionProps {
  readonly content: HeroContent
  /** Textos del formulario rápido que despliega el botón principal. */
  readonly cta: CtaContent
}

/**
 * Claim principal (único h1), directamente sobre el vídeo: estilo editorial.
 * - Tinta sobre papel, encima de la escena de líneas (SceneBackdrop): las
 *   líneas son finas y atenuadas, el contraste lo da el papel.
 * - Al hacer scroll el bloque se funde y sube (useScrollFade): desaparece
 *   antes de que entre la siguiente sección.
 * - Titular a gran escala en dos pesos (afirmación + remate ligero): jerarquía
 *   sin bajar el contraste, como haría un gris sobre vídeo.
 * - Subtítulo bajo el titular; fila inferior partida: entradilla a la
 *   izquierda, CTA a la derecha. El principal despliega el formulario rápido
 *   en una burbuja (QuickContact).
 * El h1 lleva el texto completo para lectores (sr-only); las líneas visibles
 * se animan por separado y van aria-hidden.
 */
export function IntroSection({ content, cta }: IntroSectionProps) {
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
      <div ref={blockRef} className="flex flex-col gap-6 px-gutter pb-gutter text-ink md:gap-8 md:px-8 md:pb-8">
        <p className="inline-flex items-center gap-2 self-start border border-ink/20 bg-paper/70 px-2.5 py-1 text-caption font-medium tracking-[0.14em] uppercase">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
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
        <p className="max-w-2xl text-lead font-medium">{content.subtitle}</p>

        <div className="flex flex-col gap-6 border-t border-ink/15 pt-6 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-lead">{content.lead}</p>
          <div className="flex flex-wrap gap-3">
            <QuickContact href={content.primaryCta.href} content={cta}>
              {content.primaryCta.label}
              <span aria-hidden="true" className="transition-transform duration-300 ease-out-expo group-hover:translate-x-1">
                →
              </span>
            </QuickContact>
            <SafeLink href={content.secondaryCta.href} variant="secondary">
              {content.secondaryCta.label}
            </SafeLink>
          </div>
        </div>
      </div>
    </Section>
  )
}
