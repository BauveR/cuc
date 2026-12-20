import { useState } from 'react'
import type { Plan } from '@/content/budget-types'
import { proposal } from '@/content/es/budget'
import type { Client, Quote } from '../domain'
import { ProposalDocument } from './ProposalDocument'

interface ProposalViewProps {
  readonly client: Client
  readonly quote: Quote
  readonly plan: Plan
  readonly onBack: () => void
}

/** Vista previa del documento con su barra de acciones (no se imprime). */
export function ProposalView({ client, quote, plan, onBack }: ProposalViewProps) {
  const [issuedAt] = useState(() => new Date())
  return (
    <div className="grid gap-6">
      <div className="no-print glass glass--quiet flex flex-wrap items-center justify-between gap-4 px-6 py-4">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          ← {proposal.back}
        </button>
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-caption text-ink-muted">{proposal.printHint}</span>
          <button type="button" className="btn" onClick={() => window.print()}>
            {proposal.print}
          </button>
        </div>
      </div>
      <ProposalDocument client={client} quote={quote} plan={plan} issuedAt={issuedAt} />
    </div>
  )
}
