# 104 · El formulario nace de la lámina: panel violeta macizo

Primer paso del trabajo sobre el formulario, que tiene tres:

1. **Diseño** (este paso).
2. Validaciones de los campos.
3. Comprobación del dominio del email.

## Qué cambia

- **Panel:** el formulario va sobre un panel macizo del violeta de la lámina,
  pegado a ella sin separación. En móvil, el panel va justo debajo de la
  imagen.
- **Color:** nuevo token `--color-plate: #4204b8`, el tono dominante de la
  imagen medido sobre sus píxeles.
  - El borde derecho del escaneo varía de `#1e01b5` a `#7a3ac6` según la
    altura, así que ningún color sólido casa en toda la unión.
  - Se usa el dominante, según lo pedido ("en sólidos").
- **Filete del escaneo:** la lámina tiene un filete claro en los bordes. Lo
  tapa un borde interior de 8 px del mismo violeta (`box-shadow inset`). La
  imagen no se recorta.
- **Formulario sobre el violeta:**
  - titular en blanco (`Heading inverse`) y una línea fina antes de los
    campos;
  - etiquetas en versalitas, blanco al 80 %;
  - campos rectos, sin redondear como la imagen, con relleno blanco
    translúcido; al enfocar, borde blanco y halo;
  - chips con contorno blanco; el marcado pasa a blanco con texto violeta;
  - botón claro (`LINK_VARIANTS.inverse`);
  - nota de Turnstile y texto de privacidad en blanco atenuado.
- **Errores:** nuevo token `--color-on-plate-error: #ffc2b3`, porque el
  acento terracota no contrasta sobre el violeta.

## Comprobado

- Navegador, escritorio:
  - el panel continúa la lámina y no se ve el filete en la unión;
  - campos, chips, Turnstile y botón se leen bien sobre el violeta.
- `npm run check` en verde.

## Visto de paso, sin tocar

Hay scroll horizontal de unos 17 px en escritorio, desde antes de este
cambio. Lo causan los valores de la sección de los peces, que entran
desplazados 32 px hacia fuera (`useStepRelay`).
