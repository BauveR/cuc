# 55 · Pago completo por adelantado (España y México)

Toda propuesta, en los dos mercados, puede cobrarse por adelantado.

## Opciones en «Presupuesto → Forma de pago»

| Opción | Qué se cobra al empezar |
|---|---|
| 12 cuotas | Primera cuota del paquete + mejoras mensuales + mejoras de pago único. |
| Pago único (año 1 completo) | Pago único del paquete + **12 meses de cada mejora mensual con descuento** + mejoras de pago único. Sin cuotas en los meses 1–12. |
| ☑ Prepagar el año 2 | Además, **mantenimiento + mejoras mensuales de los meses 13–24**, 12 meses con descuento. Combinable con cualquiera de las dos anteriores. |

## Descuento por pago adelantado

- Editable **por propuesta** (0–30 %), por defecto **9 %** (`src/content/es/budget/prepay.ts`),
  coherente con el ~9 % del pago único de los paquetes.
- Se aplica a las mejoras mensuales prepagadas y al año 2. El paquete **no** lo acumula: usa su
  propio precio de pago único.
- Al leer datos guardados se acota al rango; propuestas antiguas reciben 9 % y sin año 2.

## Cálculo (`quoteTotals`)

- Mejoras prepagadas = mensual × 12 × (1 − descuento).
- Año 2 = (mantenimiento + mejoras mensuales) × 12 × (1 − descuento) si se prepaga;
  si no, se informa la cuota «desde el mes 13».
- «Ahorro total por pagar por adelantado» = ahorro del paquete + mejoras + año 2.

## Documento para el cliente

Filas «12 meses por adelantado · −9 %» por mejora y una fila final «Mantenimiento y mejoras
mensuales del año 2». Los importes ocultan la cuota mensual cuando el año 1 va prepagado y
muestran «Año 2 por adelantado» en lugar de «Desde el mes 13» cuando aplica.
