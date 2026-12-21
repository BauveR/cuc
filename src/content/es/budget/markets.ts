import type { Market, MarketInfo } from '../../budget-types.ts'

export const markets: Readonly<Record<Market, MarketInfo>> = {
  es: {
    id: 'es',
    name: 'España',
    currency: '€',
    vat: 0.21,
    billing: 'Autónomo persona física',
    invoice: 'Software compatible con Verifactu',
    incomeTax: 'IRPF según beneficio',
    collection: 'Domiciliación o tarjeta, mensual',
  },
  mx: {
    id: 'mx',
    name: 'México',
    currency: 'MXN',
    vat: 0.16,
    billing: 'Persona física en RESICO',
    invoice: 'CFDI 4.0',
    incomeTax: '1–2,5 % sobre ingresos',
    collection: 'Transferencia, domiciliación o tarjeta, mensual',
  },
}
