# 107 · Formulario rápido en burbuja desde el botón del hero

## Qué hace

Al pulsar "Hablemos de tu proyecto" en el hero, una burbuja violeta crece
desde el propio botón y despliega un formulario simplificado dentro del hero.
No se salta a Contacto.

- **Colores:** los del formulario de Contacto: violeta de la lámina
  (`bg-plate`), campos translúcidos redondeados, botón claro "Enviar" junto al
  captcha.
- **Campos:** nombre, email y mensaje, con Turnstile.
  - Mercado "es" por defecto y sin servicios; la API los acepta así.
  - Misma validación en vivo que el completo (`useLiveValidation`) y mismo
    envío (`useContactSubmit` → `/api/contact`).
- **Efecto burbuja:** `clip-path: circle()` de 0 a 150 %, con centro en el
  botón (`--ox`, `--oy`, medidos al abrir) y 700 ms `ease-out-expo`. Al
  cerrar, el círculo vuelve al botón.
- **Enlace al formulario completo:** "Prefiero el formulario completo" lleva
  a `#contacto`.

## Detalles

- **Sigue siendo un enlace a `#contacto`:** sin JavaScript, o con Ctrl/⌘ +
  clic, lleva al formulario completo.
  - Al abrir la burbuja se frena la propagación del clic, porque la opción
    `anchors` de Lenis escucha en el documento y navegaba igualmente.
- **Montaje perezoso:** el formulario y el widget de Turnstile se montan al
  abrir por primera vez, así que el hero no carga Cloudflare si nadie lo pide.
  Al cerrar se conserva lo escrito.
- **Accesibilidad:**
  - `role="dialog"` no modal, con nombre ("Cuéntanos tu proyecto") y
    `aria-expanded` en el botón;
  - al abrir, el foco va a "Nombre";
  - Escape o "Cerrar" la recogen y devuelven el foco al botón;
  - cerrada es `inert`: no se alcanza con el teclado ni con lectores;
  - con reduced-motion aparece sin animación.
- **Fallos encontrados al probar y corregidos:**
  - la transición de `visibility` dejaba el panel oculto en su primer
    fotograma y el foco no entraba. Ahora la visibilidad solo se anima al
    cerrar;
  - un foco pendiente podía robárselo al botón si se cerraba enseguida. Ahora
    se cancela ese fotograma al cerrar.
- **Tamaño:** máximo 34rem de ancho y la altura de la pantalla menos la
  cabecera, con scroll interno si hace falta. En móvil se ancla a la
  izquierda.

## Comprobado

- `QuickContact.test`:
  - enlace con `#contacto`;
  - cerrada es `inert` y no monta el formulario;
  - abre con los tres campos y el foco en el nombre;
  - Escape y "Cerrar" devuelven el foco y conservan lo escrito;
  - axe.
- Navegador (escritorio):
  - burbuja desde el botón, dentro del hero, sin mover la página;
  - foco en "Nombre";
  - Escape la recoge y conserva "Ana";
  - sin errores en la consola.
  - Móvil sin comprobar en el navegador: no se pudo cambiar el tamaño de la
    ventana.
- Tipos, lint y 559 tests en verde.
