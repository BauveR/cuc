# 16 · Nuevo claim del hero y tarjeta "tech minimal"

> Commit: `feat(hero): new claim and tech-minimal hero card`

## Texto

| Campo | Antes | Ahora |
| ----- | ----- | ----- |
| eyebrow | Servicios tecnológicos · Barcelona | Desarrollo a la medida |
| title | Tecnología que trabaja para tu pyme | Más rápido. |
| titleAccent | — (nuevo) | Por diseño. |
| lead | Soporte, ciberseguridad… | Equipos ágiles que escalan contigo. |

El antetítulo se guarda en minúsculas y se pone en mayúsculas por CSS: los
lectores de pantalla no lo leen letra a letra.

## Referencias y decisiones de UI

Patrones comunes en webs de producto tech (Vercel, Linear, Stripe, Resend),
adaptados a la paleta papel/tinta del sitio sin añadir colores:

- **Titular en dos tonos**: afirmación en tinta + remate atenuado
  (`ink-muted`). Jerarquía con color, no con más tamaños ni pesos.
- **Escala mayor solo en el hero**: token `--text-hero` (hasta 84 px,
  interlínea 0.92, tracking −0.045em). El resto de titulares no cambia.
- **Antetítulo en chip**: hilo fino, mayúsculas con tracking amplio y un
  punto de acento (`accent`) a modo de indicador de estado.
- **Tarjeta de plano técnico**: borde de 1 px (`ink/10`) y marcas de esquina
  en tinta; sin sombras ni degradados. Ancho ajustado al contenido (`w-fit`).
- **Separador fino** entre el mensaje y la acción (entradilla + CTA).
- **CTA principal con flecha** que avanza 4 px en hover (`ease-out-expo`).
- Velo de papel al 85 % + `backdrop-blur-md`: contraste AA con cualquier
  fotograma del vídeo.

## Accesibilidad

- El `h1` contiene el titular completo en `sr-only`; las dos líneas visibles
  (animadas por separado con `RevealText as="span"`) van `aria-hidden`.
  La sección se nombra con ese h1 (`aria-labelledby`).
- Flecha, punto y marcas de esquina son decorativos (`aria-hidden`): el
  nombre del CTA no incluye "→".

## Tipos

`HeroContent` gana `titleAccent`. `RevealText` acepta `as="span"`.
