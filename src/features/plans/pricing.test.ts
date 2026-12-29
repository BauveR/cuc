import { describe, expect, it } from 'vitest'
import { comboSaving, defaultMarket, fill, money, planPrices } from './pricing'

describe('precios públicos de los planes', () => {
  it('lee los importes del gestor de presupuestos, en orden agente, paquete, combo', () => {
    expect(planPrices('es').map((p) => [p.kind, p.monthly, p.upfront, p.maintenance])).toEqual([
      ['agent', 89, 979, 50],
      ['basic', 109, 1190, 25],
      ['combo', 179, 1949, 69],
    ])
    expect(planPrices('mx').map((p) => p.monthly)).toEqual([990, 2390, 2990])
  })

  it('el combo ahorra lo mismo que dice el gestor (19 € y 390 MXN al mes)', () => {
    expect(comboSaving(planPrices('es'))).toBe(19)
    expect(comboSaving(planPrices('mx'))).toBe(390)
  })

  it('formatea con punto de miles (también en 4 cifras) y la moneda detrás', () => {
    expect(money(1190, '€')).toBe('1.190 €')
    expect(money(979, '€')).toBe('979 €')
    expect(money(25990, 'MXN')).toBe('25.990 MXN')
  })

  it('rellena las claves del texto y deja las desconocidas', () => {
    expect(fill('{count} cuotas · o {amount}', { count: 12, amount: '979 €' })).toBe('12 cuotas · o 979 €')
    expect(fill('{otra}', {})).toBe('{otra}')
  })

  it('México por la zona horaria; el resto, España', () => {
    expect(defaultMarket('America/Mexico_City')).toBe('mx')
    expect(defaultMarket('America/Tijuana')).toBe('mx')
    expect(defaultMarket('Europe/Madrid')).toBe('es')
    expect(defaultMarket('America/Bogota')).toBe('es')
  })
})
