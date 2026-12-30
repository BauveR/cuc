import { useCallback, useRef, useState } from 'react'
import { SECTION_IDS, getContent } from '@/content/site'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { SkipLink } from '@/components/layout/SkipLink'
import { IntroCurtain } from '@/features/intro/IntroCurtain'
import { RunnerLayer } from '@/features/runner/RunnerLayer'
import { useEntrances } from '@/features/scroll/useEntrances'
import { useSectionTriggers } from '@/features/scroll/useSectionTriggers'
import { SceneBackdrop } from '@/features/wireScene/SceneBackdrop'
import { Home } from '@/pages/Home'
import { ServicePage } from '@/pages/ServicePage'
import { linksFromHome, pageFor } from '@/lib/route'

const content = getContent()

/** Página de servicio de la URL actual (undefined = home). Se decide una vez. */
const page = typeof window === 'undefined' ? undefined : pageFor(window.location.pathname, content.pages)

/** Fuera de la home, menú y pie apuntan a las anclas de la home. */
const chrome = page
  ? {
      ...content,
      layout: { ...content.layout, nav: linksFromHome(content.layout.nav) },
      footer: {
        ...content.footer,
        columns: content.footer.columns.map((c) => ({ ...c, links: linksFromHome(c.links) })),
      },
    }
  : content

interface AppProps {
  /** Si se pasa, se muestra la cortinilla; se llama cuando empieza a subir. */
  readonly onIntroLift?: () => void
}

export function App({ onIntroLift }: AppProps) {
  const mainRef = useRef<HTMLElement>(null)
  const [introActive, setIntroActive] = useState(Boolean(onIntroLift))
  const endIntro = useCallback(() => setIntroActive(false), [])
  useSectionTriggers(mainRef) // data-active en cada [data-section]
  useEntrances(mainRef) // entrada en cascada de los [data-entrance]

  return (
    <>
      {introActive && onIntroLift && <IntroCurtain onLift={onIntroLift} onDone={endIntro} />}
      {/*
        Sin inert durante la intro: la cortinilla es decorativa (aria-hidden) y la
        página debe estar disponible para lectores de pantalla desde el inicio.
        Los clics los bloquea el propio panel mientras cubre la pantalla.
      */}
      <SkipLink label={content.layout.skipLink} />
      <Header content={chrome} introPending={introActive} {...(page && { brandHref: '/' })} />
      <SceneBackdrop />
      {/* Después del fondo: misma capa (-z-10), se pinta encima de las líneas. Solo en la home (corre por la portada). */}
      {!page && <RunnerLayer />}
      <main id={SECTION_IDS.main} ref={mainRef} tabIndex={-1} className="outline-none">
        {page ? <ServicePage content={content} page={page} /> : <Home content={content} />}
      </main>
      <Footer content={chrome} />
    </>
  )
}
