import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen, within } from '@/test/renderWithProviders'
import { PlansSection } from './PlansSection'

const { plans } = getContent()
const renderSection = () => renderWithProviders(<PlansSection content={plans} />)

describe('<PlansSection />', () => {
  it('región #planes en tono noche (continúa la escena 3D y Cómo trabajamos)', () => {
    renderSection()
    const region = screen.getByRole('region', { name: plans.title })
    expect(region).toHaveAttribute('id', 'planes')
    expect(region).toHaveAttribute('data-tone', 'night')
  })

  it('cuatro tarjetas: agente, paquete, combo y a medida, con los precios del gestor', () => {
    renderSection()
    const names = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(names).toEqual([plans.plans.agent.name, plans.plans.basic.name, plans.plans.combo.name, plans.custom.name])
    expect(screen.getByText('89 €')).toBeInTheDocument()
    expect(screen.getByText('12 cuotas · o 1.949 € en un pago')).toBeInTheDocument()
    expect(screen.getByText('Desde el mes 13: 25 €/mes de mantenimiento')).toBeInTheDocument()
    expect(screen.getByText('Ahorras 19 €/mes')).toBeInTheDocument()
  })

  it('al elegir México cambian moneda, importes, ahorro e IVA', async () => {
    const { user } = renderSection()
    await user.click(screen.getByRole('radio', { name: /México/ }))
    expect(screen.getByText('990 MXN')).toBeInTheDocument()
    expect(screen.getByText('Ahorras 390 MXN/mes')).toBeInTheDocument()
    expect(screen.getByText(plans.note.mx)).toBeInTheDocument()
  })

  it('cada plan lleva a #contacto', () => {
    renderSection()
    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(4)
    for (const link of links) expect(link).toHaveAttribute('href', '#contacto')
    expect(within(screen.getByRole('region', { name: plans.title })).getByRole('link', { name: plans.custom.action })).toBeInTheDocument()
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()
  })
})
