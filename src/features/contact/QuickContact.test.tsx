import { describe, expect, it } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen } from '@/test/renderWithProviders'
import { QuickContact } from './QuickContact'

const { cta } = getContent()
const setup = () =>
  renderWithProviders(
    <QuickContact href="#contacto" content={cta}>
      Hablemos de tu proyecto
    </QuickContact>,
  )

describe('<QuickContact />', () => {
  it('es un enlace a #contacto: sin JavaScript lleva al formulario completo', () => {
    setup()
    const trigger = screen.getByRole('link', { name: 'Hablemos de tu proyecto' })
    expect(trigger).toHaveAttribute('href', '#contacto')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('cerrado: la burbuja no se ve ni se alcanza, y el formulario aún no se ha montado', () => {
    setup()
    expect(screen.getByRole('dialog', { hidden: true })).toHaveAttribute('inert') // ni foco ni lectores
    expect(screen.queryByLabelText(cta.form.labels.email)).not.toBeInTheDocument()
  })

  it('al pulsar despliega el formulario rápido (nombre, email, mensaje) con el foco en el nombre', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('link', { name: 'Hablemos de tu proyecto' }))
    const dialog = screen.getByRole('dialog', { name: cta.quick.title })
    expect(dialog).not.toHaveAttribute('inert')
    expect(dialog.style.clipPath).toContain('150%')
    expect(screen.getByLabelText(cta.form.labels.name)).toHaveFocus()
    expect(screen.getByLabelText(cta.form.labels.email)).toBeInTheDocument()
    expect(screen.getByLabelText(cta.form.labels.message)).toBeInTheDocument()
    expect(screen.queryByLabelText(cta.form.labels.company)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: cta.quick.full })).toHaveAttribute('href', '#contacto')
  })

  it('Escape o "Cerrar" la recogen, conservan lo escrito y devuelven el foco al botón', async () => {
    const { user } = setup()
    const trigger = screen.getByRole('link', { name: 'Hablemos de tu proyecto' })
    await user.click(trigger)
    await user.type(screen.getByLabelText(cta.form.labels.name), 'Ana')
    await user.keyboard('{Escape}')
    expect(trigger).toHaveFocus()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await user.click(trigger)
    expect(screen.getByLabelText(cta.form.labels.name)).toHaveValue('Ana')
    await user.click(screen.getByRole('button', { name: cta.quick.close }))
    expect(trigger).toHaveFocus()
  })

  it('abierta no tiene violaciones de accesibilidad', async () => {
    const { user, container } = setup()
    await user.click(screen.getByRole('link', { name: 'Hablemos de tu proyecto' }))
    expect(await axe(container)).toHaveNoViolations()
  })
})
