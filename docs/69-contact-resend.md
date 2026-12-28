# 69 · Contacto con Resend, paso 1: la función `/api/contact`

Sustituye al `mailto:` (que apuntaba a `hola@example.com`): la web envía el formulario a
una función de Vercel y esta manda el aviso al equipo con Resend, desde el dominio propio.
El formulario llega en el paso 2.

## Cómo funciona

`POST /api/contact` con JSON `{ name, email, company?, message, market, website }`:

1. Solo acepta POST desde nuestro propio origen y con `Content-Type: application/json`.
   Rechaza cuerpos de más de 8 KB.
2. Limita a 5 envíos cada 10 minutos por IP. El límite vive en memoria, así que frena
   ráfagas dentro de una instancia, pero no es global.
3. Valida y limpia los campos (`api/_contact-form.js`): longitudes, email y caracteres de
   control. `website` es un **campo trampa**: si viene relleno es un bot, y se le responde
   200 sin enviar nada.
4. Envía con `fetch` a la API de Resend, sin SDK ni dependencias nuevas:
   - el email es **solo texto** (sin HTML que inyectar);
   - va al equipo, con `reply_to` = visitante, para responder directamente desde el correo;
   - **nunca** se envía nada a la dirección que escribe el visitante, así nadie puede usar el
     formulario para mandar correo a terceros.
5. Respuestas: solo códigos (`200 ok`, `400 invalid` + campos, `403`, `405`, `413`,
   `415`, `429`, `502 send`, `503 not-configured`). Los textos para el visitante van en
   `src/content` (paso 2).

## Configuración (Vercel → Settings → Environment Variables)

| Variable | Valor |
|---|---|
| `RESEND_API_KEY` | Clave de Resend (solo permiso de envío) |
| `CONTACT_TO` | Email donde quieres recibir los contactos |
| `CONTACT_FROM` | `CUC Hearts <web@cuchearts.com>` (dominio verificado en Resend) |

- **Nunca** con prefijo `VITE_` (se publicaría en el navegador) ni en el repositorio.
- Sin las tres variables, la función responde 503 (falla cerrado).
- Dominio en Resend: añadir `cuchearts.com` y copiar sus registros DNS (SPF, DKIM y,
  recomendado, DMARC) donde esté el DNS.

## Archivos

- `api/contact.js`: handler web estándar (`export function POST`), JavaScript con
  `@ts-check`, como `middleware.js`.
- `api/_contact-form.js`: validación y composición del email. El prefijo `_` hace que no se
  publique como ruta.
- `config/contact-api.test.ts`: validación, bots, origen, tipos, tamaño, límite por IP,
  fallo de Resend y configuración ausente.
- `api/` entra en typecheck, lint y cobertura.

En local, `vite` no sirve `/api`: para probarla de extremo a extremo, `vercel dev`.
