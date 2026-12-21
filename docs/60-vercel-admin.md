# 60 · Despliegue en Vercel con el administrador en una ruta privada

## Qué cambia

- **Build multipágina.** `npm run build` genera la web pública (`/`) y el administrador (`/admin/`).
  - Todo lo exclusivo del admin se emite bajo `dist/admin/assets/`: su código, sus estilos y las tarifas con sus rangos.
  - La web pública no contiene datos del administrador. Se comprueba con un test en `config/admin-build.test.ts`; el middleware, en `config/middleware.test.ts`.
- **`middleware.js` (Routing Middleware de Vercel).** Protege `/admin` y `/admin/*` con usuario y contraseña (HTTP Basic Auth).
  - Las credenciales viven solo en las variables de entorno de Vercel, nunca en el repositorio.
  - Si faltan las variables, el admin responde 503: falla cerrado.
  - La comparación se hace en tiempo constante.
  - El middleware está escrito en JavaScript ESM, con tipos comprobados por JSDoc (`checkJs`). No tiene dependencias y solo usa APIs web estándar (`atob`, Web Crypto).
  - Por qué no es TypeScript: Vercel compila `middleware.ts` con el `tsconfig.json` raíz, que está vacío (sin tipos de Node ni módulos ESM). El build daba `TS2591: Cannot find name 'process'` y en producción respondía 500 `MIDDLEWARE_INVOCATION_FAILED`.
- **`vercel.json`.**
  - Replica las cabeceras de seguridad de producción. Un test verifica que coinciden con `config/security-headers.ts`.
  - Añade `X-Robots-Tag: noindex` y `Referrer-Policy: no-referrer` en `/admin/`.
- **Sin dependencias nuevas.** El middleware deja pasar la petición con la cabecera `x-middleware-next: 1`, que es lo mismo que hace `next()` de `@vercel/functions`. La librería se quitó al sospechar que no cargaba en el runtime de Vercel.

No se usa la protección por contraseña de Vercel porque no está disponible en el plan Hobby (en Pro cuesta 20 $/mes por proyecto). El middleware está disponible en todos los planes.

## Puesta en marcha (equipo `cuchearts-6696`)

1. Fusionar la rama en `develop`, y en `main` para producción, o desplegar la rama como vista previa.
2. En vercel.com → equipo `cuchearts-6696` → **Add New → Project**, importar `BauveR/cuc` desde GitHub. Vite se detecta solo; `vercel.json` fija el build y la salida `dist`.
3. En **Settings → Environment Variables**, crear estas variables (para Production y Preview):
   - `ADMIN_USER`: usuario compartido con el colaborador.
   - `ADMIN_PASSWORD`: contraseña larga y aleatoria. Se comparte por un canal seguro, nunca en el repositorio.
   - `VITE_SITE_URL`: URL pública definitiva. Sin ella, `robots.txt` bloquea la indexación (ver docs/11).
4. En **Settings → Git**, poner `main` como rama de producción.
5. Redesplegar tras crear las variables y abrir `https://<dominio>/admin/`: el navegador pide usuario y contraseña.

## Limitación importante: los datos no se comparten

El administrador guarda clientes y presupuestos en el `localStorage` de cada navegador. El colaborador verá las mismas tarifas, pero **no** tus clientes, y lo que él cree tampoco te llegará a ti.

Para trabajar sobre los mismos datos falta uno de estos dos pasos:

- Exportar e importar en JSON: intercambio manual de archivos.
- Persistencia en servidor: Vercel con una base de datos y una API protegida por el mismo middleware.

## Verificación

- `npm run check`: 421 tests pasan.
- `vite preview` con las cabeceras de producción: el admin carga en `/admin/` sin errores de CSP.
- `dist/assets/` no contiene datos de tarifas del administrador.
