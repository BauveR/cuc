import { contract, markets } from '@/content/es/budget'
import { getContent } from '@/content/site'
import { ProposalTable } from '../proposal/ProposalTable'
import { amendmentCharges, extraById, formatDate, planAmendment, proposalReference, proposalRows, type Amendment, type Client, type Quote } from '../domain'
import { ChargesList } from './ChargesList'
import type { Plan } from '@/content/budget-types'

interface AnnexDocumentProps {
  readonly client: Client
  readonly quote: Quote
  readonly plan: Plan
  readonly amendment: Amendment
}

const brand = getContent().brand.name
const day = (d: string) => formatDate(new Date(`${d}T12:00:00`))
const t = contract.annexDoc

/** Anexo para el cliente: qué se añade, cuándo y cómo se cobra, sin tocar el contrato original. */
export function AnnexDocument({ client, quote, plan, amendment }: AnnexDocumentProps) {
  const p = planAmendment(quote, amendment, extraById)
  const index = quote.amendments.findIndex((a) => a.id === amendment.id) + 1
  // Las líneas se muestran como en la propuesta, pero en 12 cuotas y sin paquete.
  const rows = proposalRows({ ...quote, payment: 'monthly', prepayYearTwo: false, lines: amendment.lines }, plan, extraById).slice(1)
  const meta: ReadonlyArray<readonly [string, string]> = [
    [t.reference, `${proposalReference(quote, client.createdAt)}-A${index}`],
    [t.contractStart, day(quote.startDate)],
    [t.activation, `${day(amendment.date)} · ${t.monthOf.replace('{k}', String(p.k))}`],
  ]
  return (
    <article aria-labelledby="annex-title" className="proposal mx-auto grid w-full max-w-[52rem] gap-10 p-8 md:p-14">
      <header className="flex flex-wrap items-start justify-between gap-6">
        <p className="serif text-headline">{brand}</p>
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
        <p className="eyebrow">{t.kicker} · {markets[client.market].name}</p>
        <h1 id="annex-title" className="serif text-display">{plan.name}</h1>
        <p className="text-ink-muted">{[client.name, client.company].filter(Boolean).join(', ')}</p>
      </section>
      <section className="proposal-block grid gap-4">
        <h2 className="eyebrow">{t.lines}</h2>
        <ProposalTable rows={rows} market={client.market} discount={0} />
      </section>
      <section className="proposal-block grid gap-4">
        <h2 className="eyebrow">{t.charges}</h2>
        <ChargesList plan={p} charges={amendmentCharges(quote, p)} market={client.market} />
      </section>
      <footer className="proposal-block hairline grid gap-2 border-t pt-6 text-caption text-ink-muted">
        <ul className="grid gap-1.5">{t.conditions.map((c) => <li key={c}>{c}</li>)}</ul>
      </footer>
    </article>
  )
}
