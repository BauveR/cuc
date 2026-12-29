import { useState } from 'react'

export type ContactField = 'name' | 'email' | 'company' | 'message'
export type ContactStatus =
  | { readonly kind: 'idle' | 'sending' | 'sent' }
  | { readonly kind: 'invalid'; readonly fields: readonly ContactField[] }
  | { readonly kind: 'error'; readonly reason: 'rate' | 'generic' }

export const CONTACT_ENDPOINT = '/api/contact'
const FIELDS: readonly ContactField[] = ['name', 'email', 'company', 'message']

const isField = (value: unknown): value is ContactField => FIELDS.includes(value as ContactField)

/** Campos del formulario como JSON; los chips (varios valores) van como lista. */
export const formPayload = (form: HTMLFormElement): Record<string, unknown> => {
  const data = new FormData(form)
  return { ...Object.fromEntries(data), services: data.getAll('services') }
}

/** Traduce la respuesta de /api/contact (solo códigos) a un estado de la UI. */
export const statusFromResponse = async (res: Response): Promise<ContactStatus> => {
  if (res.ok) return { kind: 'sent' }
  if (res.status === 429) return { kind: 'error', reason: 'rate' }
  if (res.status === 400) {
    const body: unknown = await res.json().catch(() => null)
    const fields = (body as { fields?: unknown[] } | null)?.fields?.filter(isField) ?? []
    if (fields.length) return { kind: 'invalid', fields }
  }
  return { kind: 'error', reason: 'generic' }
}

/**
 * Envía el formulario como JSON (mismo origen: lo exige la API y la CSP).
 * Devuelve el estado y el manejador de submit; no reintenta solo.
 */
export const useContactSubmit = () => {
  const [status, setStatus] = useState<ContactStatus>({ kind: 'idle' })

  const submit = async (form: HTMLFormElement) => {
    if (status.kind === 'sending') return
    setStatus({ kind: 'sending' })
    const data = formPayload(form)
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      setStatus(await statusFromResponse(res))
    } catch {
      setStatus({ kind: 'error', reason: 'generic' })
    }
  }

  return { status, submit }
}
