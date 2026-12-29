import { afterEach, describe, expect, it, vi } from 'vitest'
import { getContent } from '@/content/site'
import { axe, renderWithProviders, screen } from '@/test/renderWithProviders'
import { ContactForm } from './ContactForm'
import { fakeTurnstile } from './fakeTurnstile'
import { CONTACT_ENDPOINT, statusFromResponse } from './useContactSubmit'

const { cta, services } = getContent()
const { form } = cta
const reply = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status })

const fill = async (user: ReturnType<typeof renderWithProviders>['user']) => {
  await user.type(screen.getByLabelText(form.labels.name), 'Ana Pérez')
  await user.type(screen.getByLabelText(form.labels.email), 'ana@empresa.test')
  await user.click(screen.getByLabelText(form.market.mx))
  await user.type(screen.getByLabelText(form.labels.message), 'Quiero un agente para reservas.')
}

describe('<ContactForm />', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    delete window.turnstile
  })

  it('envía JSON a /api/contact con los campos, servicios, mercado, el token de Turnstile y el campo trampa vacío', async () => {
    fakeTurnstile()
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
      turnstile: 'tok-123',
      services: ['seo', 'ai'],
    })
  })

  it('marca los campos que rechaza la API y lo anuncia', async () => {
    fakeTurnstile()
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
    expect(await statusFromResponse(reply(403))).toEqual({ kind: 'error', reason: 'captcha' })
    expect(await statusFromResponse(reply(503))).toEqual({ kind: 'error', reason: 'generic' })
    expect(await statusFromResponse(new Response('no json', { status: 400 }))).toEqual({ kind: 'error', reason: 'generic' })

    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
    const { user } = renderWithProviders(<ContactForm content={form} services={services.items} />)
    await fill(user)
    await user.click(screen.getByRole('button', { name: form.submit }))
    expect(await screen.findByText(form.errors.generic)).toBeInTheDocument()
  })

  it('si la API rechaza la verificación, lo dice y pide un token nuevo a Turnstile', async () => {
    const api = fakeTurnstile()
    vi.stubGlobal('fetch', vi.fn(async () => reply(403, { error: 'captcha' })))
    const { user } = renderWithProviders(<ContactForm content={form} services={services.items} />)
    expect(await screen.findByRole('group', { name: form.captcha.label })).toBeInTheDocument()
    await fill(user)
    await user.click(screen.getByRole('button', { name: form.submit }))
    expect(await screen.findByText(form.errors.captcha)).toBeInTheDocument()
    expect(api.reset).toHaveBeenCalledWith('w1')
  })

  it('el campo trampa no se puede tabular y no hay violaciones de accesibilidad', async () => {
    const { container } = renderWithProviders(<ContactForm content={form} services={services.items} />)
    expect(container.querySelector('input[name="website"]')).toHaveAttribute('tabindex', '-1')
    expect(await axe(container)).toHaveNoViolations()
  })
})
