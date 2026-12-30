# 103 · Propuesta de valor en su propia sección; Contacto con imagen y formulario

## Antes

Contacto mezclaba dos cosas:

- a la izquierda, la lámina fija con el titular "Nuestra propuesta de valor"
  encima;
- a la derecha, los cuatro compromisos en tarjetas y, debajo, el formulario.

## Ahora

### Propuesta de valor (`TrustSection`, `#confianza`)

- Sección propia, entre Casos y Contacto, en la portada y en las páginas de
  servicio.
- Formato editorial:
  - titular arriba;
  - los cuatro compromisos en columnas (4 en escritorio, 2 en tablet, 1 en
    móvil), cada uno con un filete superior, el índice a gran escala como los
    valores de Por qué, la afirmación y su prueba.
- Los compromisos entran en cascada (`data-entrance`, `useEntrances`).

### Contacto (`ClosingSection`, `#contacto`)

- Solo la imagen y, junto a ella, el titular, la entradilla y el formulario.
- La imagen:
  - sin esquinas redondeadas;
  - en escritorio, **con el mismo alto que la columna del formulario y sin
    recortarse**.
- **Por qué hace falta un hook:** el ancho de la imagen depende del alto del
  formulario, y CSS no puede resolverlo en una fila (`aspect-ratio` con
  stretch da ancho 0). `useWidthFromHeight` mide el alto con
  `ResizeObserver` y escribe el ancho en `--linked-width`, según la
  proporción de `IMAGES.plate`. El formulario ocupa el resto.
- Móvil y tablet: imagen arriba y formulario debajo.
- Ya no es sticky. La región se nombra con el titular de la llamada a la
  acción.

## Comprobado

- Tests:
  - `TrustSection`: región, compromisos, cascada y axe;
  - `ClosingSection`: imagen junto al formulario, sin propuesta de valor, y
    axe;
  - `useWidthFromHeight`;
  - el orden de secciones en la portada y en las páginas de servicio.
- Navegador, escritorio:
  - imagen de 724 × 938 con el formulario de 938 de alto;
  - proporción 0,771, la misma que el original (entera, "Plate 10" visible);
  - sin errores en la consola.
- `npm run check`: 544 tests en verde.
