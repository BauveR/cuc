import type { Market } from '@/content/budget-types'
import { contract, markets, ui } from '@/content/es/budget'
import { formatMoney, withVat, type AmendmentCharges, type AmendmentPlan } from '../domain'

const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''))

/** Lo que cobra una ampliación: al activar, por cuota, repartido y desde el mes 13. */
export function ChargesList({ plan, charges, market }: { readonly plan: AmendmentPlan; readonly charges: AmendmentCharges; readonly market: Market }) {
  const info = markets[market]
  const t = contract.preview
  const money = (n: number) => `${formatMoney(n, info)} (${formatMoney(withVat(n, info.vat), info)} ${ui.withVat})`
  const rows: Array<[string, string]> = [[t.activation, money(charges.atActivation)]]
  if (charges.perCuota) rows.push([fill(t.perCuota, { from: plan.startMonth }), money(charges.perCuota)])
  if (charges.spreadInstallment) rows.push([fill(t.spread, { from: plan.k + 1 }), money(charges.spreadInstallment)])
  if (charges.yearTwoPrepaid) rows.push([t.yearTwoPrepaid, money(charges.yearTwoPrepaid)])
  if (charges.fromMonth13) rows.push([t.fromMonth13, money(charges.fromMonth13)])
  return (
    <dl className="grid gap-2">
      {rows.map(([label, value]) => (
        <div key={label} className="hairline flex flex-wrap justify-between gap-x-6 border-b pb-2 last:border-0">
          <dt className="text-ink-muted">{label}</dt>
          <dd className="figure">{value}</dd>
        </div>
      ))}
      {plan.startMonth === contract.rules.year + 1 && plan.k < contract.rules.year && (
        <p className="text-caption text-ink-muted">{t.startsAt13}</p>
      )}
    </dl>
  )
}
