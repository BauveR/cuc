import type { Plan } from '@/content/budget-types'
import { markets, notes, proposal, terms, ui } from '@/content/es/budget'
import { getContent } from '@/content/site'
import {
  addDays, extraById, formatDate, formatMoney, formatPercent, proposalReference, proposalRows, quoteTotals,
  type Client, type Quote,
} from '../domain'
import { ProposalTable } from './ProposalTable'
import { ProposalTotals } from './ProposalTotals'
import { Monogram } from '@/components/brand/Monogram'
import { Wordmark } from '@/components/brand/Wordmark'

interface ProposalDocumentProps {
  readonly client: Client
  readonly quote: Quote
  readonly plan: Plan
  /** Fecha de emisión (inyectable en tests). */
  readonly issuedAt: Date
}

const brand = getContent().brand.name

/** Hoja de propuesta para el cliente: pensada para pantalla y para A4 impreso. */
export function ProposalDocument({ client, quote, plan, issuedAt }: ProposalDocumentProps) {
  const info = markets[client.market]
  const prepaid = quote.payment === 'upfront' || quote.prepayYearTwo
  const meta: ReadonlyArray<readonly [string, string]> = [
    [proposal.reference, proposalReference(quote, client.createdAt)],
    [proposal.date, formatDate(issuedAt)],
    [proposal.validUntil, formatDate(addDays(issuedAt, proposal.validityDays))],
  ]
  return (
    <article aria-labelledby="proposal-title" className="proposal mx-auto grid w-full max-w-[52rem] gap-10 p-8 md:p-14">
      <header className="flex flex-wrap items-start justify-between gap-6">
        {/* Logo de la web (monograma + logotipo), en tinta: se imprime igual. */}
        <p role="img" aria-label={brand} className="flex h-4 items-start gap-3 md:h-5">
          <Monogram className="h-12 shrink-0 md:h-14" />
          <Wordmark />
        </p>
        <dl className="grid grid-cols-[auto_auto] gap-x-6 gap-y-1 text-caption">
          {meta.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-ink-muted">{label}</dt>
              <dd className="figure text-right">{value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section className="grid gap-3">
        <p className="eyebrow">{proposal.kicker} · {info.name}</p>
        <h1 id="proposal-title" className="serif text-display">{plan.name}</h1>
        <p className="text-ink-muted">
          {proposal.preparedFor}{' '}
          <strong className="font-medium text-ink">{[client.name, client.company].filter(Boolean).join(', ')}</strong>
          {client.email && <span> · {client.email}</span>}
        </p>
      </section>

      <section className="proposal-block grid gap-4">
        <h2 className="eyebrow">{proposal.scope}</h2>
        <p>{plan.summary}</p>
        {/* Listas cortas en una columna; en dos, un último elemento impar ocupa la fila entera. */}
        <ul className={`grid gap-x-8 gap-y-2 ${plan.includes.length >= 4 ? 'md:grid-cols-2 print:grid-cols-2' : ''}`}>
          {plan.includes.map((item, i, all) => (
            <li key={item} className={`hairline border-t pt-2 ${all.length >= 4 && i === all.length - 1 && i % 2 === 0 ? 'md:col-span-2 print:col-span-2' : ''}`}>
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="proposal-block grid gap-4">
        <ProposalTable rows={proposalRows(quote, plan, extraById)} market={client.market} discount={prepaid ? quote.prepayDiscount : 0} />
        <p className="text-caption text-ink-muted">
          {proposal.payment[quote.payment]} {proposal.maintenance}: {formatMoney(plan.maintenance, info)}
          {ui.perMonth}. {quote.prepayYearTwo && `${proposal.yearTwoIncluded} `}
          {prepaid && quote.prepayDiscount > 0 && `${proposal.discount}: ${formatPercent(quote.prepayDiscount)}. `}
          {ui.vat} {formatPercent(info.vat)}.
        </p>
      </section>

      <section className="proposal-block grid gap-4">
        <h2 className="eyebrow">{proposal.totals}</h2>
        <ProposalTotals totals={quoteTotals(quote, plan, extraById)} market={client.market} quote={quote} />
      </section>

      <footer className="proposal-block hairline grid gap-3 border-t pt-6 text-caption text-ink-muted">
        <h2 className="eyebrow">{proposal.conditions}</h2>
        <ul className="grid gap-1.5">
          {/* ui.quote.infra ya lo dice terms[3]: no se repite en el documento. */}
          {[...terms, notes[0], notes[2]].map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p>{proposal.closing}</p>
      </footer>
    </article>
  )
}
