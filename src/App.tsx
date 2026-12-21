import { useCallback, useRef, useState } from 'react'
import { SECTION_IDS, getContent } from '@/content/site'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { SkipLink } from '@/components/layout/SkipLink'
import { IntroCurtain } from '@/features/intro/IntroCurtain'
import { RunnerLayer } from '@/features/runner/RunnerLayer'
import { useSectionTriggers } from '@/features/scroll/useSectionTriggers'
import { SceneBackdrop } from '@/features/wireScene/SceneBackdrop'
import { Home } from '@/pages/Home'

const content = getContent()

interface AppProps {
  /** Si se pasa, se muestra la cortinilla; se llama cuando empieza a subir. */
  readonly onIntroLift?: () => void
}

export function App({ onIntroLift }: AppProps) {
  const mainRef = useRef<HTMLElement>(null)
  const [introActive, setIntroActive] = useState(Boolean(onIntroLift))
  const endIntro = useCallback(() => setIntroActive(false), [])
  useSectionTriggers(mainRef) // data-active en cada [data-section]

  return (
    <>
      {introActive && onIntroLift && <IntroCurtain onLift={onIntroLift} onDone={endIntro} />}
      {/*
        Sin inert durante la intro: la cortinilla es decorativa (aria-hidden) y la
        página debe estar disponible para lectores de pantalla desde el inicio.
        Los clics los bloquea el propio panel mientras cubre la pantalla.
      */}
      <SkipLink label={content.layout.skipLink} />
      <Header content={content} introPending={introActive} />
      <SceneBackdrop />
      {/* Después del fondo: misma capa (-z-10), se pinta encima de las líneas. */}
      <RunnerLayer />
      <main id={SECTION_IDS.main} ref={mainRef} tabIndex={-1} className="outline-none">
        <Home content={content} />
      </main>
      <Footer content={content} />
    </>
  )
}
