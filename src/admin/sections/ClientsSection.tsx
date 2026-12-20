import { markets, ui } from '@/content/es/budget'
import { SectionHead } from '../components/SectionHead'
import { StatusChip } from '../components/StatusChip'
import { planById } from '../domain'
import type { BudgetStore } from '../state/useBudgetStore'
import { ClientForm } from './ClientForm'

interface ClientsSectionProps extends BudgetStore {
  readonly onOpen: (clientId: string) => void
}

export function ClientsSection({ state, dispatch, onOpen }: ClientsSectionProps) {
  return (
    <section aria-labelledby="clients-title" className="flex flex-col gap-6">
      <SectionHead id="clients-title" index={4} title={ui.nav.items.clients} lead={ui.clients.lead} />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <article className="glass p-3 md:p-5" aria-labelledby="clients-list-title">
          <h2 id="clients-list-title" className="eyebrow px-4 py-3">
            {ui.clients.list}
          </h2>
          {state.clients.length === 0 ? (
            <p className="px-4 py-10 text-ink-muted">{ui.clients.empty}</p>
          ) : (
            <ul>
              {state.clients.map((client) => {
                const quote = state.quotes[client.id]
                const plan = quote && planById.get(quote.planId)
                return (
                  <li key={client.id} className="hairline flex flex-wrap items-center gap-x-6 gap-y-2 border-t px-4 py-5">
                    <div className="grid min-w-[12rem] flex-1 gap-0.5">
                      <span className="serif text-title">{client.name}</span>
                      <span className="text-caption text-ink-muted">
                        {[client.company, client.email].filter(Boolean).join(' · ') || markets[client.market].name}
                      </span>
                    </div>
                    <span className="chip">{markets[client.market].name}</span>
                    <span className="min-w-[10rem] text-ink-muted">{plan?.name}</span>
                    {quote && <StatusChip status={quote.status} />}
                    <div className="flex gap-4">
                      <button type="button" className="btn btn--ghost" onClick={() => onOpen(client.id)}>
                        {ui.clients.open}
                        <span className="sr-only">: {client.name}</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn--link"
                        onClick={() => dispatch({ type: 'client/remove', id: client.id })}
                      >
                        {ui.clients.remove}
                        <span className="sr-only">: {client.name}</span>
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </article>
        <ClientForm onAdd={(client) => dispatch({ type: 'client/add', client })} />
      </div>
    </section>
  )
}
