import { afterEach, describe, expect, it, vi } from 'vitest'
import { getContent } from '@/content/site'
import { renderWithProviders, screen } from '@/test/renderWithProviders'
import { ContactForm } from './ContactForm'

const { cta, services } = getContent()
const { form } = cta
const setup = () => renderWithProviders(<ContactForm content={form} services={services.items} />)

describe('<ContactForm /> validación en el navegador', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('al salir de un campo dice qué falta; al corregirlo, el aviso desaparece', async () => {
    const { user } = setup()
    const email = screen.getByLabelText(form.labels.email)
    await user.type(email, 'ana.empresa.com')
    await user.tab()
    expect(email).toHaveAccessibleDescription(form.checks.noAt)
    await user.clear(email)
    await user.type(email, 'ana@empresa.com')
    expect(email).not.toHaveAttribute('aria-invalid')
  })

  it('mínimos con la cuenta de caracteres', async () => {
    const { user } = setup()
    const message = screen.getByLabelText(form.labels.message)
    await user.type(message, 'Hola')
    await user.tab()
    expect(message).toHaveAccessibleDescription('Mínimo 10 caracteres (llevas 4).')
    expect(screen.getByText('4 / 2000')).toBeInTheDocument()
  })

  it('al enviar con errores no llama a la API, lo anuncia y lleva el foco al primero', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { user } = setup()
    await user.type(screen.getByLabelText(form.labels.email), 'ana@empresa.com')
    await user.click(screen.getByRole('button', { name: form.submit }))
    expect(fetchMock).not.toHaveBeenCalled()
    expect(screen.getByText(form.invalid)).toBeInTheDocument()
    expect(screen.getByLabelText(form.labels.name)).toHaveFocus()
    expect(screen.getByLabelText(form.labels.name)).toHaveAccessibleDescription(form.checks.required)
    expect(screen.getByLabelText(form.labels.email)).not.toHaveAttribute('aria-invalid')
  })

  it('propone corregir erratas del email y la aplica con un clic', async () => {
    const { user } = setup()
    const email = screen.getByLabelText(form.labels.email)
    await user.type(email, 'ana@gmial.com')
    await user.tab()
    await user.click(screen.getByRole('button', { name: '¿Quisiste decir ana@gmail.com?' }))
    expect(email).toHaveValue('ana@gmail.com')
    expect(screen.queryByRole('button', { name: /Quisiste decir/ })).not.toBeInTheDocument()
  })

  it('al pasar del campo al botón de enviar no avisa antes de tiempo (el clic no se pierde)', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { user } = setup()
    const message = screen.getByLabelText(form.labels.message)
    await user.type(message, 'Hola')
    const submit = screen.getByRole('button', { name: form.submit })
    await user.pointer({ keys: '[MouseLeft>]', target: submit }) // pulsado, aún sin soltar
    expect(message).not.toHaveAttribute('aria-invalid') // el botón no se ha movido
    await user.pointer({ keys: '[/MouseLeft]', target: submit })
    expect(screen.getByLabelText(form.labels.name)).toHaveFocus() // el envío sí lo comprueba
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
