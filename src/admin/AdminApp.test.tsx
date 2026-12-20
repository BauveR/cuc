import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { AdminApp } from './AdminApp'
import { STORAGE_KEY } from './state/storage'

const go = (user: ReturnType<typeof userEvent.setup>, section: string) =>
  user.click(within(screen.getByRole('navigation', { name: 'Secciones' })).getByRole('button', { name: new RegExp(section) }))

describe('AdminApp', () => {
  beforeEach(() => localStorage.clear())

  it('muestra el catálogo de cada mercado y cambia de moneda', async () => {
    const user = userEvent.setup()
    const { container } = render(<AdminApp />)
    await go(user, 'Servicios')
    expect(screen.getByRole('heading', { level: 2, name: 'Paquete básico' })).toBeInTheDocument()
    expect(screen.getByText('1.190 €')).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: /México/ }))
    expect(screen.getByRole('heading', { name: 'Combo agente + paquete' })).toBeInTheDocument()
    await go(user, 'Mejoras')
    expect(screen.getByRole('rowheader', { name: /Usuario adicional/ })).toBeInTheDocument()
    expect(screen.getAllByText('150 MXN').length).toBeGreaterThan(0)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('crea un cliente, compone su presupuesto y lo persiste', async () => {
    const user = userEvent.setup()
    const { container, unmount } = render(<AdminApp />)
    expect(screen.getByText(/Aún no hay clientes/)).toBeInTheDocument()
    await go(user, 'Presupuesto')
    expect(screen.getByText(/Crea primero un cliente/)).toBeInTheDocument()

    await go(user, 'Clientes')
    await user.type(screen.getByLabelText('Nombre'), 'Taquería Luz')
    await user.selectOptions(screen.getByLabelText('Mercado'), 'mx')
    await user.click(screen.getByRole('button', { name: 'Añadir cliente' }))
    await user.click(screen.getByRole('button', { name: /Abrir presupuesto/ }))

    await user.click(screen.getByRole('radio', { name: 'Combo agente + paquete' }))
    await user.selectOptions(screen.getByLabelText('Añadir mejora'), 'user')
    const price = screen.getByLabelText('Precio')
    await user.clear(price)
    await user.type(price, '100')
    expect(screen.getByText('Por debajo del rango')).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: 'Pago único' }))
    expect(screen.getByText(/Ahorro con pago único/)).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Estado'), 'accepted')

    const summary = screen.getByRole('complementary', { name: 'Total de la propuesta' })
    expect(within(summary).getByText('32.790 MXN + IVA 5.246,4 MXN')).toBeInTheDocument() // 32.690 + 100
    expect(await axe(container)).toHaveNoViolations()
    expect(localStorage.getItem(STORAGE_KEY)).toContain('Taquería Luz')

    unmount()
    render(<AdminApp />)
    expect(screen.getByRole('button', { name: /Taquería Luz/ })).toBeInTheDocument()
    await go(user, 'Clientes')
    await user.click(screen.getByRole('button', { name: /Eliminar/ }))
    expect(screen.getByText('Sin clientes todavía.')).toBeInTheDocument()
  })
})
