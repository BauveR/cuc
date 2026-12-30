# 106 · Botón "Enviar" junto al captcha y campos redondeados

Ajustes del diseño del formulario, a petición del usuario.

- **Botón:** el texto pasa de "Escríbenos" a **"Enviar"** (`content.form.submit`).
- **Alineado con el captcha:** el botón va en la misma fila que el widget de
  Turnstile, a la derecha, con la parte de arriba a la misma altura y el mismo
  alto (65 px).
  - La nota "Protegido por Cloudflare Turnstile" pasa debajo del widget.
  - El texto de privacidad va en su propia línea al final.
  - En móvil, widget y botón se apilan.
- **Campos:** vuelven a tener esquinas redondeadas (`rounded-2xl`), sobre el
  mismo relleno blanco translúcido del panel violeta.

## Comprobado

- Navegador: botón y widget empiezan a la misma altura, 65 px cada uno; botón
  con el texto "Enviar"; sin errores en la consola.
- Tipos, lint y tests en verde.
