# 62 · Importes que caben en el resumen del presupuesto

## Problema

En el panel «Total de la propuesta», los importes grandes en MXN («43.620,64 MXN»)
desbordaban el recuadro. El total iba en `text-display` (hasta 3,5 rem) y la moneda tenía
el mismo tamaño que la cifra, dentro de una columna fija de 22 rem.

## Cambios

- **`<Amount>`** (`src/admin/components/Amount.tsx`): pinta la cifra y la moneda en un
  `<span class="money-unit">` aparte, a 0,42 em, en sans y gris. En texto normal no baja de
  0,72 rem ni supera la cifra. El texto completo sigue siendo «43.620,64 MXN», así que
  lectores de pantalla, copiar y buscar funcionan igual.
- **Resumen ajustable**: el panel es un *container* (`container-type: inline-size`). El
  total destacado usa `min(text-display, 16cqi)` y el resto `min(text-headline, 13cqi)`.
  Nunca superan el ancho del panel (probado con 502.679,97 MXN).
- Se usa en el resumen, en los totales del documento y en `<Money>`, que alimenta tarjetas
  de paquete, catálogo y ahorro.
- `formatAmount()` en `domain/format.ts`: la cifra sin moneda.

## Tests

- `src/admin/components/Amount.test.tsx`.
- `src/test/money.ts`: matcher `money('1.190 €')` para importes con la moneda en su propio
  elemento. Lo usan los tests del admin y del documento.
