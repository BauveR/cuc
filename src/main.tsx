import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { holdReveal, shouldPlayIntro } from './features/intro/introGate'
import { AppProviders } from './providers/AppProviders'
import { getContent } from './content/site'
import { pageFor } from './lib/route'
import './styles/index.css'

const root = document.getElementById('root')
if (!root) throw new Error('Elemento #root no encontrado')

// Fuera de React (StrictMode duplica inicializadores): se decide una vez.
// La cortinilla es de la portada: en las páginas de servicio no se muestra.
const isHome = !pageFor(window.location.pathname, getContent().pages)
const releaseReveal = isHome && shouldPlayIntro() ? holdReveal() : undefined

createRoot(root).render(
  <StrictMode>
    <AppProviders>
      <App {...(releaseReveal && { onIntroLift: releaseReveal })} />
    </AppProviders>
  </StrictMode>,
)
