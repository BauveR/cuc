import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen, setMatchMedia, within } from '@/test/renderWithProviders'
import { ProcessSection, stepNumber } from './ProcessSection'

const { process } = getContent()

describe('<ProcessSection />', () => {
  it('usa una lista ordenada con un paso por elemento', () => {
    renderWithProviders(<ProcessSection content={process} />)
    const list = screen.getByRole('list')
    expect(list.tagName).toBe('OL')
    expect(within(list).getAllByRole('listitem')).toHaveLength(process.steps.length)
  })

  it('numera 01–05 de forma decorativa (oculta a lectores)', () => {
    renderWithProviders(<ProcessSection content={process} />)
    for (const number of screen.getAllByText('01')) expect(number.closest('[aria-hidden="true"]')).not.toBeNull()
    expect(screen.getAllByText(stepNumber(process.steps.length - 1)).length).toBeGreaterThan(0)
  })

  it('formatea el número de paso con dos dígitos', () => {
    expect(stepNumber(0)).toBe('01')
    expect(stepNumber(9)).toBe('10')
  })

  it('marca un paso activo a la vez (data-active) y el contador es decorativo', () => {
    renderWithProviders(<ProcessSection content={process} />)
    const items = within(screen.getByRole('list')).getAllByRole('listitem')
    // (En jsdom todos los pasos cuentan como pasados: cuál esté activo da igual.)
    expect(items.filter((li) => li.dataset['active'] === 'true')).toHaveLength(1)
    expect(screen.getAllByText('05').some((el) => el.closest('[aria-hidden="true"]'))).toBe(true)
  })

  it('con reduced-motion todos los pasos se ven activos', () => {
    setMatchMedia((q) => q.includes('prefers-reduced-motion'))
    renderWithProviders(<ProcessSection content={process} />)
    const items = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(items.every((li) => li.dataset['active'] === 'true')).toBe(true)
  })

  it('no tiene violaciones de accesibilidad', async () => {
    const { container } = renderWithProviders(<ProcessSection content={process} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
