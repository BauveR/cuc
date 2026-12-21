# 61 · Mercado obligatorio al dar de alta un cliente

## Problema

Un cliente de México abría su presupuesto con los **paquetes de España y en euros**. El
presupuesto toma paquetes, moneda e IVA de `client.market`, y ese cálculo es correcto. El
fallo estaba en el alta: el selector «Mercado» venía **preseleccionado en España**. Si se
escribía una procedencia mexicana (p. ej. «Monterrey») sin tocar el selector, el cliente
se guardaba como España sin ningún aviso.

## Cambios

- **Alta**: el selector empieza vacío («Elige España o México») y es `required`. Sin
  mercado no se guarda el cliente. Tras cada alta vuelve a quedar vacío.
- **Edición**: sin cambios. Conserva el mercado del cliente y las reglas de
  [58](58-client-edit.md).
- **Presupuesto**: el selector de cliente muestra el mercado y la moneda
  («Taquería Sol · México · MXN»), para ver de un vistazo con qué tarifa se trabaja.

## Monedas por región (revisado)

Todos los importes del admin se formatean con `formatMoney` / `<Money>` y el mercado
correspondiente: el del cliente en presupuesto, contrato, anexos y documento; el del
paquete en las tarjetas del catálogo. No hay ningún «€» ni «MXN» fijo fuera de
`src/content/es/budget/markets.ts`. Los totales del dashboard se suman por mercado y nunca
se mezclan monedas.

## Clientes ya guardados con el mercado mal

Se corrigen desde **Clientes → Editar → Mercado: México**. La propuesta vuelve al primer
paquete de México y sin mejoras. Si la propuesta ya está **aceptada**, el mercado está
bloqueado: hay que pasarla antes a otro estado.

## Archivos

- `src/admin/clients/ClientForm.tsx`: mercado sin valor por defecto, obligatorio.
- `src/admin/sections/QuotePicker.tsx`: mercado y moneda en cada opción.
- `src/content/es/budget/leads.ts`: texto `fields.marketPlaceholder`.
- `src/admin/clients/ClientForm.test.tsx`: tests del fallo.
