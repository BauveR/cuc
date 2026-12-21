import { LEAD_SOURCES, MARKETS, QUOTE_STATUSES } from '@/content/budget-types'
import { leads, markets, ui } from '@/content/es/budget'
import { NONE, emptyFilters, presetRange, type ClientFilters, type DatePreset, type Facet } from '../domain'

interface ClientFiltersBarProps {
  readonly value: ClientFilters
  readonly onChange: (next: ClientFilters) => void
  readonly cities: readonly Facet[]
  readonly campaigns: readonly Facet[]
  readonly now: Date
}

const PRESETS: readonly DatePreset[] = ['all', 'd7', 'd30', 'month', 'year']
const t = leads.filters

export function ClientFiltersBar({ value, onChange, cities, campaigns, now }: ClientFiltersBarProps) {
  const set = (patch: Partial<ClientFilters>) => onChange({ ...value, ...patch })
  const select = (label: string, current: string, options: ReadonlyArray<readonly [string, string]>, key: keyof ClientFilters) => (
    <label className="label">
      {label}
      <select value={current} onChange={(e) => set({ [key]: e.target.value })} className="field">
        <option value="all">{t.all}</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  )
  const facetOptions = (list: readonly Facet[]) => list.map((f) => [f.key, f.key === NONE ? t.none : f.label] as const)
  const activePreset = PRESETS.find((p) => {
    const r = presetRange(p, now)
    return r.from === value.from && r.to === value.to
  })

  return (
    <section aria-label={t.title} className="glass glass--quiet grid gap-5 p-6">
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        <label className="label md:col-span-3 xl:col-span-2">
          {t.search}
          <input type="search" value={value.query} placeholder={t.searchHint} onChange={(e) => set({ query: e.target.value })} className="field" />
        </label>
        {select(t.market, value.market, MARKETS.map((m) => [m, markets[m].name] as const), 'market')}
        {select(t.source, value.source, LEAD_SOURCES.map((s) => [s, leads.sources[s]] as const), 'source')}
        {select(t.city, value.city, facetOptions(cities), 'city')}
        {select(t.campaign, value.campaign, facetOptions(campaigns), 'campaign')}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <div role="radiogroup" aria-label={t.period} className="grid gap-1.5">
          <span className="label" aria-hidden="true">{t.period}</span>
          <span className="segmented">
            {PRESETS.map((p) => (
              <button key={p} type="button" role="radio" aria-checked={activePreset === p} onClick={() => set(presetRange(p, now))}>
                {t.presets[p]}
              </button>
            ))}
          </span>
        </div>
        <label className="label">
          {t.from}
          <input type="date" value={value.from} max={value.to || undefined} onChange={(e) => set({ from: e.target.value })} className="field figure" />
        </label>
        <label className="label">
          {t.to}
          <input type="date" value={value.to} min={value.from || undefined} onChange={(e) => set({ to: e.target.value })} className="field figure" />
        </label>
        {select(t.status, value.status, QUOTE_STATUSES.map((s) => [s, ui.quote.statuses[s]] as const), 'status')}
        <button type="button" className="btn btn--link ml-auto" onClick={() => onChange(emptyFilters)}>{t.clear}</button>
      </div>
    </section>
  )
}
