# 56 · Dashboard de clientes: procedencia, filtros y mejoras en bloque

La sección **Clientes** pasa de lista a dashboard.

## Datos nuevos de cada cliente

| Campo | Uso |
|---|---|
| Procedencia | Ciudad o zona, texto libre con sugerencias de las ya usadas. Se agrupa sin distinguir mayúsculas ni espacios. |
| Cómo llegó | Web, Recomendación, Redes sociales, Publicidad, Evento, Contacto directo, Otro. |
| Link o campaña | URL o código. Si la URL lleva `utm_campaign`, ese es el «link»; si no, dominio + ruta. Dos URLs con la misma campaña cuentan como el mismo link. |
| Fecha de alta | Hoy por defecto; se puede poner una anterior para registrar clientes ya existentes. |

Clientes guardados antes: procedencia y link vacíos («Sin dato»), fuente «Otro».

## Dashboard

- **Resumen del filtro**: clientes que lo cumplen (de cuántos), año 1 en cartera por moneda
  (enviadas + aceptadas) y top 4 por fuente, procedencia y link.
- **Filtros** (`filterClients`): texto (nombre/empresa/correo), mercado, fuente, procedencia,
  link (incluye «Sin dato»), estado y periodo de alta: rápidos (7 días, 30 días, este mes,
  este año, siempre) o desde/hasta, inclusivos y en hora local.
- **Tabla** con selección (casilla por fila y «todos los visibles»).

## Acciones en bloque (solo sobre los seleccionados visibles)

- **Asignar mejora** (`planAssignment`): añade la mejora al presupuesto de cada cliente con el
  precio sugerido **de su mercado**. No la duplica si ya la tiene y **no toca propuestas
  aceptadas o perdidas** (cambiaría un precio cerrado). Un mensaje resume el resultado.
- **Cambiar estado** de todas las propuestas seleccionadas.

## Limitaciones

- Procedencia y link se registran a mano: sin servidor no se pueden capturar solos.
- Los clientes existentes aún no se pueden editar (ver docs siguientes).
