import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { AdminApp } from '../AdminApp'
import { STORAGE_KEY } from '../state/storage'

const seed = {
  clients: [{ id: 'cli-0001', name: 'Clínica Norte', company: '', email: '', market: 'es', city: '', source: 'web', campaign: '', createdAt: '2026-01-10T10:00:00Z' }],
  quotes: {
    'cli-0001': {
      clientId: 'cli-0001', planId: 'es-basic', payment: 'monthly', status: 'accepted', prepayDiscount: 0.09, prepayYearTwo: false,
      lines: [], startDate: '2026-01-15', amendments: [], updatedAt: '2026-01-10T10:00:00Z',
    },
  },
}

describe('Ampliaciones de un contrato en curso', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-06-20T10:00:00'))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
  })
  afterEach(() => vi.useRealTimers())

  it('registra una ampliación en el mes 6, muestra su anexo y la anula en garantía', async () => {
    const user = userEvent.setup()
    const { container } = render(<AdminApp />)
    await user.click(screen.getByRole('button', { name: /Clínica Norte/ }))
    expect(screen.getByText('6 de 12')).toBeInTheDocument()
    expect(screen.getByText('Sin ampliaciones.')).toBeInTheDocument()

    const composer = within(screen.getByRole('heading', { name: 'Nueva ampliación' }).closest('div.glass') as HTMLElement)
    await user.selectOptions(composer.getByLabelText('Añadir mejora'), 'user')
    await user.selectOptions(composer.getByLabelText('Añadir mejora'), 'source')
    await user.click(composer.getByLabelText(/Repartir los pagos únicos/))
    expect(composer.getByText('Pago único repartido, cuotas 7–12')).toBeInTheDocument()
    expect(composer.getByText(/^41,67 €/)).toBeInTheDocument()
    await user.click(composer.getByRole('button', { name: 'Registrar ampliación' }))

    expect(screen.getByText(/En garantía hasta/)).toBeInTheDocument()
    const schedule = () => within(screen.getByRole('table', { name: 'Calendario de cobros' }))
    expect(schedule().getByRole('rowheader', { name: '7' }).closest('tr')).toHaveTextContent('160,67 €') // 109 + 10 + 41,67
    expect(await axe(container)).toHaveNoViolations()

    await user.click(screen.getByRole('button', { name: 'Ver anexo' }))
    const annex = screen.getByRole('article', { name: 'Paquete básico' })
    expect(within(annex).getByText(/P-20260110-0001-A1/)).toBeInTheDocument()
    expect(within(annex).getByText(/mes 6 del contrato/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Volver al editor/ }))

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.getByText('Anulada en garantía')).toBeInTheDocument()
    expect(schedule().getByRole('rowheader', { name: '7' }).closest('tr')).toHaveTextContent('109 €')
    await user.click(screen.getByRole('button', { name: 'Borrar registro' }))
    expect(screen.getByText('Sin ampliaciones.')).toBeInTheDocument()
  })
})
