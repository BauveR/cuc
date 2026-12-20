import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { AdminApp } from '../AdminApp'
import { STORAGE_KEY } from '../state/storage'

const c = (id: string, name: string, extra: object) => ({ id, name, company: '', email: '', market: 'es', city: '', source: 'web', campaign: '', createdAt: '2026-12-10T12:00:00Z', ...extra })
const q = (clientId: string, status = 'draft') => ({ clientId, planId: 'es-basic', payment: 'monthly', status, prepayDiscount: 0.09, prepayYearTwo: false, startDate: '', amendments: [], lines: [], updatedAt: '' })
const seed = {
  clients: [
    c('a', 'Ana', { city: 'Madrid', campaign: 'https://x.com/?utm_campaign=navidad' }),
    c('b', 'Beto', { city: 'Madrid', campaign: 'navidad', source: 'ads' }),
    c('k', 'Kiko', { city: 'Madrid', campaign: 'navidad' }),
    c('z', 'Zoe', { city: 'Sevilla', source: 'referral', createdAt: '2026-03-01T12:00:00Z' }),
  ],
  quotes: { a: q('a'), b: q('b'), k: q('k', 'accepted'), z: q('z') },
}

describe('Dashboard de clientes', () => {
  beforeEach(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(seed)))

  it('filtra por link, asigna una mejora en bloque y cambia estados', async () => {
    const user = userEvent.setup()
    const { container } = render(<AdminApp />)
    await user.click(within(screen.getByRole('navigation')).getByRole('button', { name: /Clientes/ }))
    const table = () => within(screen.getByRole('table', { name: 'Clientes filtrados' }))
    expect(table().getAllByRole('row')).toHaveLength(5)

    await user.selectOptions(screen.getByLabelText('Link'), 'navidad')
    expect(table().getAllByRole('row')).toHaveLength(4) // cabecera + Ana, Beto, Kiko
    expect(screen.getByRole('region', { name: 'Clientes en el filtro' })).toHaveTextContent('3 de 4')

    await user.click(screen.getByLabelText('Seleccionar todos los visibles'))
    await user.selectOptions(screen.getByLabelText('Mejora a asignar'), 'user')
    await user.click(screen.getByRole('button', { name: 'Asignar a la selección' }))
    expect(screen.getByRole('status')).toHaveTextContent('En propuestas: 2. Como ampliación de contratos aceptados: 0. Ya la tenían: 0. Sin tocar (perdidas o sin fecha de inicio): 1.')
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as typeof seed & { quotes: Record<string, { lines: unknown[] }> }
    expect([stored.quotes['a']?.lines.length, stored.quotes['k']?.lines.length, stored.quotes['z']?.lines.length]).toEqual([1, 0, 0])

    await user.selectOptions(screen.getByLabelText('Cambiar estado'), 'sent')
    expect(screen.getByRole('status')).toHaveTextContent('Estado cambiado en 3 propuestas.')
    expect(await axe(container)).toHaveNoViolations()

    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    await user.click(screen.getByRole('radio', { name: 'Este año' }))
    await user.type(screen.getByLabelText('Buscar'), 'zoe')
    expect(table().getAllByRole('row')).toHaveLength(2)
    // La selección anterior queda fuera del filtro: no hay acciones hasta elegir a alguien visible.
    expect(screen.queryByRole('button', { name: 'Quitar selección' })).not.toBeInTheDocument()
    await user.click(screen.getByLabelText('Seleccionar Zoe'))
    await user.click(screen.getByRole('button', { name: 'Quitar selección' }))

    await user.click(screen.getByRole('button', { name: 'Editar: Zoe' }))
    const form = within(screen.getByRole('form', { name: 'Editar cliente' }))
    expect(form.getByLabelText('Procedencia (ciudad o zona)')).toHaveValue('Sevilla')
    await user.clear(form.getByLabelText('Procedencia (ciudad o zona)'))
    await user.type(form.getByLabelText('Procedencia (ciudad o zona)'), 'Málaga')
    await user.type(form.getByLabelText('Link o campaña'), 'feria-mlg')
    await user.click(form.getByRole('button', { name: 'Guardar cambios' }))
    expect(screen.getByRole('status')).toHaveTextContent('Cliente actualizado.')
    expect(table().getByRole('row', { name: /Zoe/ })).toHaveTextContent('Málaga')
    expect(table().getByRole('row', { name: /Zoe/ })).toHaveTextContent('feria-mlg')

    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    await user.click(screen.getByRole('button', { name: 'Editar: Kiko' }))
    // Kiko pasó a «enviada» con el cambio de estado en bloque: su mercado se puede cambiar, con aviso.
    await user.selectOptions(screen.getByLabelText(/^Mercado/, { selector: 'form select' }), 'mx')
    expect(screen.getByText(/reinicia el paquete y las mejoras/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('form', { name: 'Editar cliente' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Quitar selección' })).not.toBeInTheDocument()
  })
})
