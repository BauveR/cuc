# 54 · Propuesta para el cliente (imprimir / PDF)

Desde **Presupuesto → Ver propuesta** se pasa del editor a un documento listo para el cliente.
«Imprimir o guardar PDF» abre el diálogo del navegador (`window.print()`); ahí se elige
«Guardar como PDF». Sin dependencias nuevas ni servidor.

## Contenido del documento

- Marca (`getContent().brand.name`, hoy «[NOMBRE]»), referencia `P-AAAAMMDD-XXXX`
  (fecha de alta + final del id del cliente), fecha de emisión y validez de 30 días.
- Mercado, paquete y destinatario (nombre, empresa, correo).
- Qué incluye el paquete.
- Tabla de conceptos (`proposalRows`): el paquete como 12 × cuota o pago único; cada mejora
  separa implantación (pago único) y cuota mensual.
- Forma de pago, mantenimiento desde el mes 13 e IVA del mercado.
- Los cuatro importes: cuota meses 1–12, primer cobro, total año 1 (destacado) y desde el
  mes 13, cada uno con base, IVA y total.
- Condiciones comunes, pago único por adelantado, revisión anual, infraestructura a coste.
  La nota interna de revisión por gestor/contador/abogado **no** se incluye.

## Impresión

`src/admin/proposal.css`: A4 con márgenes de 14×16 mm. Al imprimir se ocultan lienzo,
orbes, navegación y barras (`.no-print`); los bloques no se parten entre páginas
(`break-inside: avoid`).

## Archivos

- `src/content/es/budget/proposal.ts`: textos y días de validez.
- `src/admin/domain/proposal.ts`: filas, referencia y fechas (+ test).
- `src/admin/proposal/`: `ProposalView` (barra de acciones), `ProposalDocument`,
  `ProposalTable`, `ProposalTotals` (+ test de flujo con axe).
