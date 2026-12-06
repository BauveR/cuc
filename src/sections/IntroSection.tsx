import { RevealText } from '@/components/RevealText/RevealText'
import { SafeLink } from '@/components/ui/SafeLink'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS, type HeroContent } from '@/content/site'

const TITLE_ID = 'intro-title'

/** Marcas de esquina (estilo plano técnico). Decorativas. */
const CORNERS = ['-left-px -top-px border-l border-t', '-right-px -top-px border-r border-t',
  '-bottom-px -left-px border-b border-l', '-bottom-px -right-px border-b border-r'] as const

interface IntroSectionProps {
  readonly content: HeroContent
}

/**
 * Claim principal (único h1). Fondo transparente: deja ver el vídeo y el 3D.
 * Tarjeta "tech minimal": hilo fino + marcas de esquina, antetítulo en chip,
 * titular grande en dos tonos (afirmación + remate) y CTA con flecha.
 * Velo de papel translúcido → contraste AA sea cual sea el fotograma.
 * El h1 lleva el texto completo para lectores (sr-only); las dos líneas
 * visibles se animan por separado y van aria-hidden.
 */
export function IntroSection({ content }: IntroSectionProps) {
  return (
    <Section
      id={SECTION_IDS.intro}
      labelledBy={TITLE_ID}
      tone="transparent"
      // El texto se apoya dentro del recuadro del vídeo, que acaba a un gutter
      // del borde inferior del viewport visible (100svh − gutter). La sección
      // empieza bajo el header y mide 100lvh → sobran lvh − svh + header + gutter,
      // y otro gutter de aire dentro del vídeo.
      className="flex min-h-lvh flex-col justify-end pb-[calc(100lvh-100svh+var(--spacing-header)+2*var(--spacing-gutter))]!"
    >
      <div className="relative mx-gutter flex flex-col gap-8 border border-ink/10 bg-paper/85 p-6 backdrop-blur-md md:w-fit md:max-w-[65%] md:p-8 md:pr-16">
        {CORNERS.map((pos) => (
          <span key={pos} aria-hidden="true" className={`absolute size-2.5 border-ink ${pos}`} />
        ))}

        <header className="flex flex-col items-start gap-5">
          <p className="inline-flex items-center gap-2 border border-ink/15 px-2.5 py-1 text-caption font-medium tracking-[0.14em] text-ink uppercase">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            {content.eyebrow}
          </p>
          <h1 id={TITLE_ID} className="text-hero font-semibold break-words">
            <span className="sr-only">{`${content.title} ${content.titleAccent}`}</span>
            <span aria-hidden="true">
              <RevealText as="span" className="block">
                {content.title}
              </RevealText>
              <RevealText as="span" className="block text-ink-muted">
                {content.titleAccent}
              </RevealText>
            </span>
          </h1>
        </header>

        <div className="flex flex-col gap-6 border-t border-ink/10 pt-6">
          <p className="max-w-prose text-lead text-ink-muted">{content.lead}</p>
          <div className="flex flex-wrap gap-3">
            <SafeLink href={content.primaryCta.href} variant="primary" className="group gap-2">
              {content.primaryCta.label}
              <span aria-hidden="true" className="transition-transform duration-300 ease-out-expo group-hover:translate-x-1">
                →
              </span>
            </SafeLink>
            <SafeLink href={content.secondaryCta.href} variant="secondary">
              {content.secondaryCta.label}
            </SafeLink>
          </div>
        </div>
      </div>
    </Section>
  )
}
