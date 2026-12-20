import type { Market } from '@/content/budget-types'
import { extras, ui } from '@/content/es/budget'
import { Money } from '../components/Money'
import { SectionHead } from '../components/SectionHead'
import { RangeBar } from './RangeBar'

export function ExtrasSection({ market }: { readonly market: Market }) {
  return (
    <section aria-labelledby="extras-title" className="flex flex-col gap-6">
      <SectionHead id="extras-title" index={3} title={ui.nav.items.extras} lead={ui.extras.lead} />
      <div className="glass overflow-x-auto p-3 md:p-5">
        <table className="w-full min-w-[44rem] border-separate border-spacing-0 text-left">
          <thead>
            <tr className="eyebrow">
              <th scope="col" className="px-4 py-3 font-normal">{ui.extras.cols.name}</th>
              <th scope="col" className="px-4 py-3 font-normal">{ui.extras.cols.billing}</th>
              <th scope="col" className="px-4 py-3 text-right font-normal">{ui.extras.suggested}</th>
              <th scope="col" className="w-[30%] px-4 py-3 font-normal">{ui.extras.cols.range}</th>
            </tr>
          </thead>
          <tbody>
            {extras.map((extra) => {
              const range = extra.prices[market]
              const recurring = extra.recurring?.[market]
              return (
                <tr key={extra.id} className="align-top">
                  <th scope="row" className="hairline border-t px-4 py-5 font-medium">
                    {extra.name}
                    {extra.note && <span className="block text-caption text-ink-muted">{extra.note}</span>}
                  </th>
                  <td className="hairline border-t px-4 py-5">
                    <span className="chip">{ui.extras.billing[extra.billing]}</span>
                  </td>
                  <td className="hairline border-t px-4 py-5 text-right">
                    <Money amount={range.suggested} market={market} className="serif text-title" />
                    {recurring && (
                      <span className="block text-caption text-ink-muted">
                        {ui.extras.plusMonthly} <Money amount={recurring.suggested} market={market} />
                        {ui.perMonth}
                      </span>
                    )}
                  </td>
                  <td className="hairline border-t px-4 py-6">
                    <RangeBar range={range} market={market} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
