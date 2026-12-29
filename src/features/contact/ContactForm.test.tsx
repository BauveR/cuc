import { afterEach, describe, expect, it, vi } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen } from '@/test/renderWithProviders'
import { ContactForm } from './ContactForm'
import { CONTACT_ENDPOINT, statusFromResponse } from './useContactSubmit'

const { cta, services } = getContent()
const { form } = cta
const reply = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status })

const fill = async (user: ReturnType<typeof renderWithProviders>['user']) => {
  await user.type(screen.getByLabelText(form.labels.name), 'Ana Pérez')
  await user.type(screen.getByLabelText(form.labels.email), 'ana@empresa.test')
  await user.click(screen.getByLabelText(form.market.mx))
  await user.type(screen.getByLabelText(form.labels.message), 'Quiero un agente para reservas.')
  await user.click(screen.getByLabelText(form.captcha.label))
  await screen.findByText(form.captcha.verified, undefined, { timeout: 2000 })
}

describe('<ContactForm />', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('envía JSON a /api/contact con los campos, servicios, mercado y el campo trampa vacío', async () => {
    const fetchMock = vi.fn(async () => reply(200, { ok: true }))
    vi.stubGlobal('fetch', fetchMock)
    const { user } = renderWithProviders(<ContactForm content={form} services={services.items} />)
    await fill(user)
    await user.click(screen.getByLabelText('SEO'))
    await user.click(screen.getByLabelText('IA aplicada'))
    await user.click(screen.getByRole('button', { name: form.submit }))

    expect(await screen.findByText(form.sent.title)).toBeInTheDocument()
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe(CONTACT_ENDPOINT)
    expect(JSON.parse(String(init.body))).toEqual({
      name: 'Ana Pérez',
      email: 'ana@empresa.test',
      company: '',
      market: 'mx',
      message: 'Quiero un agente para reservas.',
      website: '',
      captcha: 'on',
      services: ['seo', 'ai'],
    })
  })

  it('marca los campos que rechaza la API y lo anuncia', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => reply(400, { error: 'invalid', fields: ['email', 'otro'] })))
    const { user } = renderWithProviders(<ContactForm content={form} services={services.items} />)
    await fill(user)
    await user.click(screen.getByRole('button', { name: form.submit }))

    expect(await screen.findByText(form.invalid)).toBeInTheDocument()
    const email = screen.getByLabelText(form.labels.email)
    expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(email).toHaveAccessibleDescription(form.fieldErrors.email)
    expect(screen.getByLabelText(form.labels.name)).not.toHaveAttribute('aria-invalid')
  })

  it('errores de red o de servidor: mensaje genérico; ráfagas: aviso propio', async () => {
    expect(await statusFromResponse(reply(429))).toEqual({ kind: 'error', reason: 'rate' })
    expect(await statusFromResponse(reply(503))).toEqual({ kind: 'error', reason: 'generic' })
    expect(await statusFromResponse(new Response('no json', { status: 400 }))).toEqual({ kind: 'error', reason: 'generic' })

    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
    const { user } = renderWithProviders(<ContactForm content={form} services={services.items} />)
    await fill(user)
    await user.click(screen.getByRole('button', { name: form.submit }))
    expect(await screen.findByText(form.errors.generic)).toBeInTheDocument()
  })

  it('el captcha de muestra es obligatorio y pasa por «verificando» antes de quedar marcado', async () => {
    const { user } = renderWithProviders(<ContactForm content={form} services={services.items} />)
    const box = screen.getByLabelText(form.captcha.label)
    expect(box).toBeRequired()
    await user.click(box)
    expect(screen.getByText(form.captcha.verifying)).toBeInTheDocument()
    expect(await screen.findByText(form.captcha.verified, undefined, { timeout: 2000 })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: form.captcha.verified })).toBeChecked()
  })

  it('el campo trampa no se puede tabular y no hay violaciones de accesibilidad', async () => {
    const { container } = renderWithProviders(<ContactForm content={form} services={services.items} />)
    expect(container.querySelector('input[name="website"]')).toHaveAttribute('tabindex', '-1')
    expect(await axe(container)).toHaveNoViolations()
  })
})
