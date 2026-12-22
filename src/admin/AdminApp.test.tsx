import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { AdminApp } from './AdminApp'
import { STORAGE_KEY } from './state/storage'
import { money } from '@/test/money'

const go = (user: ReturnType<typeof userEvent.setup>, section: string) =>
  user.click(within(screen.getByRole('navigation', { name: 'Secciones' })).getByRole('button', { name: new RegExp(section) }))

describe('AdminApp', () => {
  beforeEach(() => localStorage.clear())

  it('muestra el catálogo de cada mercado y cambia de moneda', async () => {
    const user = userEvent.setup()
    const { container } = render(<AdminApp />)
    await go(user, 'Servicios')
    expect(screen.getByRole('heading', { level: 2, name: 'Paquete básico' })).toBeInTheDocument()
    expect(screen.getByText(money('1.190 €'))).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: /México/ }))
    expect(screen.getByRole('heading', { name: 'Combo agente + paquete' })).toBeInTheDocument()
    await go(user, 'Mejoras')
    expect(screen.getByRole('rowheader', { name: /Usuario adicional/ })).toBeInTheDocument()
    expect(screen.getAllByText(money('150 MXN')).length).toBeGreaterThan(0)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('crea un cliente, compone su presupuesto y lo persiste', async () => {
    const user = userEvent.setup()
    const { container, unmount } = render(<AdminApp />)
    expect(screen.getByText(/Aún no hay clientes/)).toBeInTheDocument()
    await go(user, 'Presupuesto')
    expect(screen.getByText(/Crea primero un cliente/)).toBeInTheDocument()

    await go(user, 'Clientes')
    const form = within(screen.getByRole('form', { name: 'Nuevo cliente' }))
    await user.type(form.getByLabelText('Nombre'), 'Taquería Luz')
    await user.selectOptions(form.getByLabelText('Mercado'), 'mx')
    await user.click(form.getByRole('button', { name: 'Añadir cliente' }))
    await user.click(screen.getByRole('button', { name: /Abrir presupuesto/ }))

    await user.click(screen.getByRole('radio', { name: 'Combo agente + paquete' }))
    await user.selectOptions(screen.getByLabelText('Añadir mejora'), 'user')
    const price = screen.getByLabelText('Precio')
    await user.clear(price)
    await user.type(price, '100')
    expect(screen.getByText('Por debajo del rango')).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: 'Pago único' }))
    expect(screen.getByText(/Ahorro total por pagar por adelantado/)).toBeInTheDocument()

    const summary = screen.getByRole('complementary', { name: 'Total de la propuesta' })
    // Pago completo: 32.690 + 12 × 100 × 0,91 = 33.782
    expect(within(summary).getAllByText('33.782 MXN + IVA 5.405,12 MXN')).toHaveLength(2) // primer cobro = año 1
    expect(within(summary).queryByText(/Cuota mensual, meses 1–12/)).not.toBeInTheDocument()

    const discount = screen.getByLabelText(/Descuento por pago adelantado/)
    await user.clear(discount)
    await user.type(discount, '0')
    expect(within(summary).getAllByText('33.890 MXN + IVA 5.422,40 MXN')).toHaveLength(2)
    await user.click(screen.getByLabelText(/Prepagar el año 2/))
    expect(within(summary).getByText('Año 2 por adelantado (meses 13–24)')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Estado'), 'accepted')
    expect(screen.getByRole('note')).toHaveTextContent(/contrato original no se modifica/)
    expect(screen.getByLabelText(/Descuento por pago adelantado/)).toBeDisabled()
    expect(screen.getByLabelText('Inicio del contrato')).not.toHaveValue('')
    expect(screen.getByRole('table', { name: 'Calendario de cobros' })).toBeInTheDocument()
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
