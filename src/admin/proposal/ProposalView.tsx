import { useState } from 'react'
import type { Plan } from '@/content/budget-types'
import { PrintView } from '../components/PrintView'
import type { Client, Quote } from '../domain'
import { ProposalDocument } from './ProposalDocument'

interface ProposalViewProps {
  readonly client: Client
  readonly quote: Quote
  readonly plan: Plan
  readonly onBack: () => void
}

/** Vista previa de la propuesta para el cliente. */
export function ProposalView({ client, quote, plan, onBack }: ProposalViewProps) {
  const [issuedAt] = useState(() => new Date())
  return (
    <PrintView onBack={onBack}>
      <ProposalDocument client={client} quote={quote} plan={plan} issuedAt={issuedAt} />
    </PrintView>
  )
}
