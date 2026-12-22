import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { plans } from '@/content/es/budget'
import { PlanScope } from './PlanScope'

const plan = (id: string) => {
  const found = plans.find((p) => p.id === id)
  if (!found) throw new Error(`No existe el paquete ${id}`)
  return found
}
const group = (name: string): HTMLElement => {
  const section = screen.getByRole('heading', { name }).closest('section')
  if (!section) throw new Error(`Sin grupo ${name}`)
  return section
}

describe('PlanScope', () => {
  it('detalla un combo por grupos: agente y paquete básico, cada uno con lo suyo', () => {
    render(<PlanScope plan={plan('mx-combo')} variant="document" />)
    const agent = group('Agente básico con IA')
    const basic = group('Paquete básico')
    expect(within(agent).getByText(/Un proceso y un canal/)).toBeInTheDocument()
    expect(within(basic).getByText('Panel y reportes automáticos')).toBeInTheDocument()
  })

  it('España: el agente del combo lleva el límite de conversaciones de España', () => {
    render(<PlanScope plan={plan('es-combo')} variant="card" />)
    expect(screen.getByText(/Límite de 1.000 conversaciones/)).toBeInTheDocument()
  })

  it('un paquete simple es una lista sin grupos', () => {
    render(<PlanScope plan={plan('es-basic')} variant="card" />)
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(5)
  })
})
