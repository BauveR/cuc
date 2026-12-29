# 87 · Formulario de contacto en «Empecemos»

El botón «Escríbenos» (mailto) del cierre pasa a ser un formulario que envía a
`/api/contact` (Resend, `docs/69-contact-resend.md`, traído de
`feat/contact-resend`). Textos de «Empecemos» sin cambios; «Escríbenos» es el
botón de envío.

## Diseño (tendencias revisadas, dic. 2026)

- **Una columna, pocos campos** (nombre, email, empresa opcional, mensaje): el
  consenso actual es reducir lo que hay que escribir.
- **Chips en píldora** para lo que se puede elegir con un clic: servicios
  (varios, opcional; son los 5 del sitio) y mercado (España/México).
- **Campos rellenos** (fondo suave, sin borde) muy redondeados (`rounded-2xl`)
  y **etiqueta siempre visible encima**: no solo placeholder, que desaparece al
  escribir (accesibilidad). Foco: papel + borde de tinta + halo.
- Tarjeta `rounded-[2rem]` con sombra suave; botón en píldora.
- Validación nativa primero; la API marca campos y se anuncian (aria-live).

## Captcha (provisional)

`CaptchaDemo`: casilla obligatoria que simula «Verificando…» → «Verificado».
**No verifica nada** y la API no lo comprueba: es solo para mostrar el diseño.
Contra bots, de momento: campo trampa + límite de 5 envíos/10 min por IP.

Sustituto real recomendado:
- **Cloudflare Turnstile**: gratis, casi siempre invisible, sin cookies de
  seguimiento. Requiere mencionarlo en la política de privacidad (transferencia
  a EE. UU.).
- **Friendly Captcha** (UE): alternativa si se quiere evitar la transferencia
  fuera de la UE. reCAPTCHA queda descartado (cookies, consentimiento RGPD).
Ambos necesitan validar el token en `api/contact.js` con una clave secreta en
Vercel y abrir su dominio en la CSP.

## API

`parseContact` acepta `services` (solo ids conocidos, sin repetir) y el email
añade «Servicios: …». Sin `RESEND_API_KEY`, `CONTACT_TO` y `CONTACT_FROM` en
Vercel la función responde 503 y el formulario muestra el error genérico.
