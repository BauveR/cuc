# 96 · Contacto: Cloudflare Turnstile real (sustituye al captcha de muestra)

## Qué cambia

- El captcha de muestra (casilla que no verificaba nada) pasa a ser
  **Cloudflare Turnstile**:
  - es gratis;
  - no usa cookies de seguimiento;
  - no hace falta que el DNS esté en Cloudflare.
- Casi siempre pasa solo. Si Cloudflare duda, muestra una casilla.
- **La API lo verifica con Cloudflare** antes de enviar el email. Si no lo
  hace, el envío no es real.
  - Sin token o con un token inválido → 403. El formulario muestra un mensaje
    propio y pide un token nuevo (es de un solo uso).
  - Sin `TURNSTILE_SECRET_KEY` → 503: falla cerrado.
- El envío sigue con **Resend** (decisión: no usar Cloudflare Email Sending).
- El aviso de privacidad del formulario menciona Turnstile.

## Configuración (pendiente, la haces tú)

1. Cloudflare → Turnstile → *Add widget*:
   - hostname `cuchearts.com` (y `www.cuchearts.com` si se usa);
   - modo *Managed*.
2. Vercel → Environment Variables (Production):
   - `VITE_TURNSTILE_SITE_KEY` = clave de **sitio**. Es pública y va en el
     bundle.
   - `TURNSTILE_SECRET_KEY` = clave **secreta**. Solo en Vercel; nunca
     `VITE_*`, nunca en el repo ni en el chat.
3. Volver a desplegar: `VITE_*` se incrusta al compilar.

En desarrollo no hace falta nada. Sin clave, el widget usa la clave de
pruebas de Cloudflare (siempre pasa) y avisa de que es de prueba.

## Cómo

- `src/features/contact/turnstileApi.ts`:
  - carga el script oficial una vez (`render=explicit`);
  - `siteKey()` decide la clave: configurada → pruebas en dev → ninguna en
    producción sin clave.
- `src/features/contact/Turnstile.tsx`:
  - pinta el widget con el campo `turnstile`;
  - si el script no carga, muestra un aviso;
  - `resetKey` pide un token nuevo tras cada envío fallido.
- `useContactSubmit.ts`: cuenta los envíos fallidos (`failures`) y traduce 403
  a `captcha`.
- `api/_turnstile.js`: `verifyHuman()` llama a `siteverify` con la clave
  secreta, el token y la IP. Solo `success: true` cuenta.
- `api/contact.js`:
  - exige `TURNSTILE_SECRET_KEY`;
  - la verificación va después de la validación, así que los bots del campo
    trampa siguen recibiendo un falso 200.
- CSP (`config/security-headers.ts` y `vercel.json`): se añade
  `https://challenges.cloudflare.com` en `script-src` y en el nuevo
  `frame-src`.
- Contenido: `captcha` = { label, note, failed } y `errors.captcha`.
- Tests:
  - `config/contact-form.test.ts` (validación + `verifyHuman`), separado de
    `contact-api.test.ts`;
  - `turnstileApi.test.ts`;
  - `fakeTurnstile.ts` para los tests del formulario.
- Borrado: `CaptchaDemo.tsx`.

## Pendiente

- El pie enlaza a `/privacidad`, pero esa página no existe todavía. Al
  crearla, debe mencionar Cloudflare Turnstile como encargado del tratamiento
  anti-spam.

## Comprobado

- Navegador (dev, clave de pruebas): el widget carga sin errores de CSP, pasa
  y rellena el token.
- `npm run check`: 535 tests en verde.
