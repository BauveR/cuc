# 63 · Presupuesto: detalles que ve el cliente

Revisión del documento y del editor de presupuestos antes de enseñarlo a clientes. Un
commit por punto.

## Decimales en dinero

Antes: «50.052,8 MXN», «4.907,2 MXN». Ahora `formatAmount` redondea a céntimos y muestra
**0 decimales si el importe es exacto** («1.308 €») o **siempre 2** si no («50.052,80 MXN»).
Los porcentajes siguen con hasta un decimal («9,5 %»).

## Primer cobro con el año 2 prepagado

Si se prepaga el año 2, el primer cobro (año 1 + año 2) era mayor que «Total año 1» y
aparecía primero, sin explicar por qué. Ahora:

- **Orden**: Total año 1 → Año 2 por adelantado → **Primer cobro**, que va al final como
  suma de lo anterior. Sin año 2 el orden no cambia.
- **Etiqueta**: «Primer cobro (año 1 + año 2)».
- Editor y documento comparten `summaryLabel()` (`src/admin/components/summaryLabel.ts`)
  y reciben la propuesta (`quote`) en lugar de la lista de filas.
