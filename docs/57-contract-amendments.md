# 57 · Contratos en curso: ampliaciones, calendario y anexo

Reglas acordadas el 20-12-2026 para añadir mejoras a un contrato ya aceptado.

## Reglas

| # | Regla |
|---|---|
| 1 | La mejora mensual termina con el contrato (cuota 12) y luego se suma al mantenimiento. |
| 2 | Se cobra desde la **siguiente cuota**, sin prorrateo por días. |
| 3 | El pago único puede **repartirse** entre las cuotas restantes, solo en 12 cuotas y si quedan **3 o más**. |
| 4 | Si quedan **menos de 2** cuotas, la mejora mensual empieza en el mes 13. |
| 5 | Precio fijo desde la ampliación hasta el mes 12. |
| 6 | **30 días de garantía** por ampliación: cancelada dentro, no cobra nada. |
| 7 | Cancelada después: lo mensual deja de cobrarse en la siguiente cuota; lo pagado no se devuelve (las cuotas de un pago único repartido se siguen cobrando: el trabajo ya está entregado). |

Constantes en `src/content/es/budget/contract.ts`.

## Según la forma de pago

| Contrato | Mensual de la ampliación | Pago único |
|---|---|---|
| 12 cuotas | + a cada cuota desde la siguiente hasta la 12 | al activar, o repartido (regla 3) |
| Año 1 prepagado | meses restantes del año 1 por adelantado con su descuento | al activar |
| Año 2 prepagado | su parte de los meses 13–24 por adelantado (en el mes 13; al activar si empieza en el año 2) | al activar |
| Mantenimiento | + a la cuota desde la siguiente | al activar |

## Modelo y cálculo

- `Quote.startDate` (cuota 1) se fija sola al aceptar; editable. `contractMonth` da el mes en
  curso; `dueDate` ajusta al último día del mes si hace falta.
- `Quote.amendments`: fecha, líneas, `spreadOnce`, `cancelledAt`.
- `planAmendment` / `amendmentCharges` (`domain/contract.ts`) y `contractSchedule`
  (`domain/schedule.ts`): 24 cuotas con contrato + ampliaciones, y la cuota desde el mes 25.

## Interfaz

- Propuesta aceptada: el original queda **de solo lectura** (aviso + controles desactivados).
  Para corregirlo, cambiar el estado a borrador.
- **Contrato**: inicio, mes en curso («6 de 12» o «Fase de mantenimiento»).
- **Ampliaciones**: editor con vista previa de cobros, lista con estado (en garantía hasta…,
  activa, cancelada, anulada en garantía), cancelar, borrar registro erróneo y **anexo**
  imprimible (referencia `P-…-A1`).
- **Calendario de cobros**: 24 cuotas con base, IVA y la parte de ampliaciones; cuota en curso marcada.
- **Dashboard**: asignar una mejora a contratos aceptados crea una ampliación con fecha de hoy.
  Se saltan perdidas y aceptadas sin fecha de inicio.

## Fuera de alcance

Cambio de paquete a mitad de contrato (p. ej. agente → combo en México): caso aparte.
