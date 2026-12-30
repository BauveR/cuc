type Text = string

type Fields<T> = { readonly name: T; readonly email: T; readonly company: T; readonly message: T }

/** Formulario de contacto (/api/contact). Los errores, por código de la API. */
export interface ContactFormContent {
  readonly labels: Fields<Text>
  readonly placeholders: Fields<Text>
  /** Chips de servicio (opcionales): las opciones son los servicios del sitio. */
  readonly services: { readonly legend: Text }
  readonly market: { readonly legend: Text; readonly es: Text; readonly mx: Text }
  /** Cloudflare Turnstile: nombre del bloque, nota bajo el widget y aviso si no carga. */
  readonly captcha: { readonly label: Text; readonly note: Text; readonly failed: Text }
  /** Campo trampa para bots (oculto): etiqueta por si un lector de pantalla llega a él. */
  readonly honeypot: Text
  readonly submit: Text
  readonly sending: Text
  readonly sent: { readonly title: Text; readonly text: Text }
  readonly invalid: Text
  /** Si la API rechaza un campo (sin detalle: la API solo devuelve el código). */
  readonly fieldErrors: Fields<Text>
  /**
   * Avisos al validar en el navegador (al salir del campo y al enviar).
   * {min}, {max} y {count} se sustituyen; {email} es la corrección sugerida.
   */
  readonly checks: {
    readonly required: Text
    readonly short: Text
    readonly long: Text
    readonly noAt: Text
    readonly domain: Text
    readonly format: Text
    readonly suggest: Text
    readonly counter: Text
  }
  readonly errors: { readonly rate: Text; readonly captcha: Text; readonly generic: Text }
  readonly privacy: Text
}
