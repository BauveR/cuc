# 53 · Administrador de presupuestos

Dashboard interno para preparar propuestas con las tarifas cerradas de España y México
(documento «Tarifas y precios», 20-12-2026).

## Cómo abrirlo

`npm run dev` → <http://localhost:5173/admin/>. **Solo existe en desarrollo**: el build de
producción usa únicamente `index.html`, así que `/admin/` no se publica. Lleva
`noindex` y `no-referrer` por si algún día se despliega.

## Secciones

| # | Sección | Qué hace |
|---|---------|----------|
| 01 | Resumen | Por mercado: clientes, cuota mensual aceptada, año 1 en cartera (enviadas + aceptadas), propuestas por estado. EUR y MXN nunca se suman. |
| 02 | Servicios | Paquetes por mercado (selector España/México): cuota, pago único, mantenimiento, alcance, condiciones e impuestos. |
| 03 | Mejoras | Catálogo con precio sugerido (tarifa cerrada) y rango mín.–máx. de negociación. |
| 04 | Clientes | Alta (nombre, empresa, correo, mercado) y cartera. Cada cliente nace con una propuesta en borrador con el primer paquete de su mercado. |
| 05 | Presupuesto | Paquete, forma de pago, mejoras con precio editable (aviso si sale del rango), estado y totales sin IVA / IVA / con IVA. |

## Cálculo (`src/admin/domain/pricing.ts`)

- Cuota meses 1–12 = cuota del paquete (0 si pago único) + mejoras mensuales.
- Primer cobro = pago único o primera cuota + mejoras de pago único + mejoras mensuales.
- Total año 1 = 12 cuotas o pago único + mejoras únicas + 12 × mejoras mensuales.
- Desde el mes 13 = mantenimiento + mejoras mensuales.
- El agente adicional suma implantación (única) y su cuota mensual.

## Rangos de las mejoras

El sugerido es el precio del documento. El rango es una **propuesta mía, a validar**:
≈ −10/15 % (socios) y ≈ +20/30 % (casos complejos). «Escala a big data» no tiene
precio en el documento: su rango (3.000–12.000 € / 55.000–220.000 MXN) es solo orientativo.
Se editan en `src/content/es/budget/extras.ts`.

## Datos

- Tarifas y textos: `src/content/es/budget/` (tipos en `src/content/budget-types.ts`).
- Clientes y propuestas: `localStorage` (`cuc.budget.v1`), solo en ese navegador. Al leer
  se valida la forma y se descarta lo inválido. Sin servidor, sin secretos.

## Diseño

Referencia Axel Vervoordt: cal, lino, piedra; vacío generoso, contraste bajo, titulares con
serifa del sistema y líneas finas. Vidrio líquido (`.glass` en `src/admin/admin.css`):
`backdrop-filter` sobre «objetos» difusos de piedra, barro y ocre, borde especular y una
cáustica que sigue al puntero (`usePointerSheen`, desactivada con movimiento reducido).
Fallback opaco sin `backdrop-filter` o con `prefers-reduced-transparency`.

## Pendiente / ideas

- Exportar la propuesta a PDF o enlace para el cliente; exportar/importar JSON de respaldo.
- Infraestructura estimada (coste + 15 %) dentro del presupuesto.
- Persistencia en servidor con autenticación si se usa entre varias personas.
