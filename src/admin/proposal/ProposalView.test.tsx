import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { AdminApp } from '../AdminApp'
import { STORAGE_KEY } from '../state/storage'
import { money } from '@/test/money'

const t = '2026-12-20T10:00:00Z'
const seed = {
  clients: [{ id: 'cli-0001', name: 'Clínica Norte', company: 'Norte SL', email: 'hola@norte.test', market: 'es', createdAt: t }],
  quotes: {
    'cli-0001': {
      clientId: 'cli-0001', planId: 'es-basic', payment: 'monthly', status: 'sent', updatedAt: t,
      lines: [{ id: 'l1', extraId: 'agent', qty: 1, price: 450, recurring: 15 }],
    },
  },
}

describe('Propuesta para el cliente', () => {
  beforeEach(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(seed)))

  it('muestra el documento con conceptos y totales, imprime y vuelve al editor', async () => {
    const print = vi.fn()
    vi.stubGlobal('print', print)
    const user = userEvent.setup()
    const { container } = render(<AdminApp />)
    await user.click(screen.getByRole('button', { name: /Clínica Norte/ }))
    await user.click(screen.getByRole('button', { name: 'Ver propuesta' }))

    const doc = screen.getByRole('article', { name: 'Paquete básico' })
    expect(within(doc).getByText(/P-20261220-0001/)).toBeInTheDocument()
    expect(within(doc).getByText('Clínica Norte, Norte SL')).toBeInTheDocument()
    const rows = within(doc).getAllByRole('row')
    expect(rows).toHaveLength(4) // cabecera + paquete + implantación + cuota del agente
    expect(within(doc).getByText('1.308 €')).toBeInTheDocument() // 12 × 109
    expect(within(doc).getByText(money('2.344,98 €'))).toBeInTheDocument() // año 1: (1.308 + 450 + 180) × 1,21
    expect(within(doc).getAllByText(/^Infraestructura/)).toHaveLength(1) // sin condiciones repetidas
    // Paquete básico: 5 puntos en dos columnas; el último, impar, ocupa la fila entera.
    const scope = within(doc).getByText('Una sesión de formación').closest('ul')
    expect(scope).toHaveClass('md:grid-cols-2')
    expect(scope?.lastElementChild).toHaveClass('md:col-span-2')
    expect(await axe(container)).toHaveNoViolations()

    await user.click(screen.getByRole('button', { name: 'Imprimir o guardar PDF' }))
    expect(print).toHaveBeenCalledOnce()
    await user.click(screen.getByRole('button', { name: /Volver al editor/ }))
    expect(screen.getByRole('heading', { level: 1, name: 'Presupuesto' })).toBeInTheDocument()
  })
})
