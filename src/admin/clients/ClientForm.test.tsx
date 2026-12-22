import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AdminApp } from '../AdminApp'

const go = (user: ReturnType<typeof userEvent.setup>, section: string) =>
  user.click(within(screen.getByRole('navigation', { name: 'Secciones' })).getByRole('button', { name: new RegExp(section) }))

describe('Alta de cliente: mercado', () => {
  beforeEach(() => localStorage.clear())

  it('no da de alta un cliente sin elegir mercado (antes quedaba en España por defecto)', async () => {
    const user = userEvent.setup()
    render(<AdminApp />)
    await go(user, 'Clientes')
    const form = within(screen.getByRole('form', { name: 'Nuevo cliente' }))
    expect(form.getByLabelText('Mercado')).toHaveValue('')
    await user.type(form.getByLabelText('Nombre'), 'Cliente sin mercado')
    await user.type(form.getByLabelText(/Procedencia/), 'Monterrey')
    await user.click(form.getByRole('button', { name: 'Añadir cliente' }))
    expect(screen.queryByRole('button', { name: /Abrir presupuesto/ })).not.toBeInTheDocument()
  })

  it('un cliente de México abre su presupuesto con paquetes y moneda de México', async () => {
    const user = userEvent.setup()
    render(<AdminApp />)
    await go(user, 'Clientes')
    const form = within(screen.getByRole('form', { name: 'Nuevo cliente' }))
    await user.type(form.getByLabelText('Nombre'), 'Taquería Sol')
    await user.selectOptions(form.getByLabelText('Mercado'), 'mx')
    await user.click(form.getByRole('button', { name: 'Añadir cliente' }))
    // El formulario vuelve a quedar sin mercado para el siguiente alta.
    expect(form.getByLabelText('Mercado')).toHaveValue('')
    await user.click(screen.getByRole('button', { name: /Abrir presupuesto/ }))

    expect(screen.getByRole('option', { name: 'Taquería Sol · México · MXN' })).toBeInTheDocument()
    const plans = within(screen.getByRole('group', { name: 'Paquete' }))
    expect(plans.getByRole('radio', { name: 'Combo agente + paquete' })).toBeInTheDocument()
    expect(plans.queryByText(/€/)).not.toBeInTheDocument()
    expect(plans.getAllByText(/MXN/).length).toBeGreaterThan(0)
  })
})
