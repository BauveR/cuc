import { vi } from 'vitest'
import type { TurnstileApi } from './turnstileApi'

/** Solo para tests. Turnstile falso: como el real, añade un campo oculto con el token y avisa por callback. */
export const fakeTurnstile = () => {
  const api = {
    render: vi.fn((el: HTMLElement, options: Record<string, unknown>) => {
      const input = Object.assign(document.createElement('input'), { type: 'hidden', name: String(options['response-field-name']), value: 'tok-123' })
      el.append(input)
      ;(options['callback'] as (token: string) => void)('tok-123')
      return 'w1'
    }),
    reset: vi.fn(),
    remove: vi.fn(),
  } satisfies TurnstileApi
  window.turnstile = api
  return api
}
