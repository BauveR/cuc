type Text = string

type Fields<T> = { readonly name: T; readonly email: T; readonly company: T; readonly message: T }

/** Formulario de contacto (/api/contact). Los errores, por código de la API. */
export interface ContactFormContent {
  readonly labels: Fields<Text>
  readonly placeholders: Fields<Text>
  /** Chips de servicio (opcionales): las opciones son los servicios del sitio. */
  readonly services: { readonly legend: Text }
  readonly market: { readonly legend: Text; readonly es: Text; readonly mx: Text }
  /** Captcha provisional (solo de muestra, sin verificación real). */
  readonly captcha: { readonly label: Text; readonly verifying: Text; readonly verified: Text; readonly note: Text }
  /** Campo trampa para bots (oculto): etiqueta por si un lector de pantalla llega a él. */
  readonly honeypot: Text
  readonly submit: Text
  readonly sending: Text
  readonly sent: { readonly title: Text; readonly text: Text }
  readonly invalid: Text
  readonly fieldErrors: Fields<Text>
  readonly errors: { readonly rate: Text; readonly generic: Text }
  readonly privacy: Text
}
