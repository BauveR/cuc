# 16 · Nuevo claim del hero, editorial sobre el vídeo

> Commit: `feat(hero): new claim placed editorially over the video`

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

Primera versión: tarjeta de papel "tech minimal" (hilo fino, marcas de
esquina). **Descartada** a favor de un estilo más editorial y juvenil: el
texto va **directamente sobre el vídeo**, sin tarjeta.

- **Scrim fijo con el vídeo**: degradado de tinta dentro del recuadro del
  vídeo (`HeroVideo`, fondo fijo): `inverse` 85 % abajo → 55 % al 75 % de
  alto → transparente. Primera versión: el degradado iba en la sección y se
  deslizaba sobre el vídeo fijo al hacer scroll → **descartado**.
- **Fundido al hacer scroll** (`useScrollFade`): el bloque de texto sube con
  la página y además se funde y se eleva 48 px durante el primer 30 % de
  ventana. Desaparece antes de salir de la zona oscura del scrim → nunca
  queda texto sin contraste. Solo `opacity`/`transform` (no `visibility`:
  sigue accesible). Con reduced-motion no se anima.
- **Contraste verificado en el peor caso** (fotograma blanco), en
  `tokens.test.ts`: entradilla/CTA sobre ≥ 85 % de tinta ≥ 4.5:1; titular
  (texto grande) sobre ≥ 55 % ≥ 3:1; chip con fondo propio (70 %) ≥ 4.5:1.
- **Titular a escala editorial**: `--text-hero` hasta 144 px, limitado por
  `15svh` para no desbordar pantallas anchas y bajas.
- **Dos pesos en vez de dos colores**: "Más rápido." semibold + "Por diseño."
  light (Inter variable). Un gris sobre vídeo no garantiza contraste.
- **Fila inferior partida** (portada de revista): entradilla a la izquierda,
  CTA a la derecha, con filete fino encima.
- **Antetítulo en chip** con fondo de tinta translúcido, hilo claro y punto.
- **CTA**: principal `inverse` (papel) con flecha que avanza en hover;
  secundario `inverseOutline` (nueva variante de `SafeLink`).

## Accesibilidad

- El `h1` contiene el titular completo en `sr-only`; las dos líneas visibles
  (animadas por separado con `RevealText as="span"`) van `aria-hidden`.
- Flecha y punto son decorativos (`aria-hidden`): el nombre del CTA no
  incluye "→".

## Tipos

`HeroContent` gana `titleAccent`. `RevealText` acepta `as="span"`. `SafeLink` gana `inverseOutline`. Nuevo hook `useScrollFade`.
