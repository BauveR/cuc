import { useState } from 'react'
import type { Market } from '@/content/budget-types'
import { ui } from '@/content/es/budget'
import { MarketSwitch } from './components/MarketSwitch'
import { Rail, type View } from './components/Rail'
import { usePointerSheen } from './components/usePointerSheen'
import { ClientsSection } from './sections/ClientsSection'
import { ExtrasSection } from './sections/ExtrasSection'
import { Overview } from './sections/Overview'
import { PlansSection } from './sections/PlansSection'
import { QuoteSection } from './sections/QuoteSection'
import { useBudgetStore } from './state/useBudgetStore'

/** Administrador de presupuestos: catálogo España/México, clientes y propuestas. */
export function AdminApp() {
  const store = useBudgetStore()
  const canvas = usePointerSheen<HTMLDivElement>()
  const [view, setView] = useState<View>('overview')
  const [market, setMarket] = useState<Market>('es')
  const [clientId, setClientId] = useState<string | null>(null)
  const openQuote = (id: string) => {
    setClientId(id)
    setView('quote')
  }
  const catalog = view === 'plans' || view === 'extras'

  return (
    <div ref={canvas} className="admin-canvas">
      <div aria-hidden="true" className="admin-orb admin-orb--stone" />
      <div aria-hidden="true" className="admin-orb admin-orb--clay" />
      <div aria-hidden="true" className="admin-orb admin-orb--ochre" />
      <div className="admin-layout mx-auto grid max-w-[92rem] gap-6 p-4 md:grid-cols-[14rem_1fr] md:gap-8 md:p-8">
        <Rail view={view} onChange={setView} />
        <div className="flex min-w-0 flex-col gap-6 pb-16">
          <div className="no-print glass glass--quiet flex flex-wrap items-center justify-between gap-4 px-6 py-4">
            <p className="text-ink-muted">{ui.intro}</p>
            {catalog && <MarketSwitch value={market} onChange={setMarket} />}
          </div>
          <main>
            {view === 'overview' && <Overview state={store.state} onOpen={openQuote} />}
            {view === 'plans' && <PlansSection market={market} />}
            {view === 'extras' && <ExtrasSection market={market} />}
            {view === 'clients' && <ClientsSection {...store} onOpen={openQuote} />}
            {view === 'quote' && <QuoteSection {...store} clientId={clientId} onPick={setClientId} />}
          </main>
        </div>
      </div>
    </div>
  )
}
