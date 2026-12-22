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

## Condiciones sin repetir

En «Condiciones» del documento se repetían dos ideas:

- **Infraestructura a coste (+15 %)**: estaba en `terms` y otra vez en `ui.quote.infra`.
  Se quita la segunda del documento; el editor la sigue mostrando bajo el resumen.
- **Tarifas fijas durante las 12 cuotas**: estaba en `notes[2]` y en el cierre
  (`proposal.closing`). El cierre queda en «Precios sin IVA salvo donde se indica.».

## «Qué incluye» equilibrado

La lista iba siempre en dos columnas. Con un número impar de puntos, el último quedaba
solo a la izquierda; el combo de México (3 puntos) se veía cojo.

- Menos de 4 puntos: una columna.
- 4 o más: dos columnas (también al imprimir). Si son impares, el último ocupa la fila entera.

Pendiente de contenido: en los combos, «Agente básico con IA» y «Paquete básico completo»
no detallan qué incluye cada uno.

## Logo en el documento

La cabecera de la propuesta mostraba el texto `[NOMBRE]`. Ahora lleva el logo de la web,
monograma y logotipo (`Monogram` + `Wordmark`), en tinta para que se imprima igual. El
nombre accesible sigue siendo `brand.name`, como en la cabecera de la web: cuando se fije
la marca definitiva en `src/content/es/index.ts`, cambia en los dos sitios.

## Combos con su contenido detallado

Los combos decían solo «Agente básico con IA» y «Paquete básico completo», sin explicar qué
lleva cada uno. Ahora `Plan.bundle` lista las partes del combo con su alcance:

- **España**: el agente con el alcance de España (límite de 1.000 conversaciones y
  paquetes de expansión) + el paquete básico.
- **México**: el agente con el alcance de México (1.500 conversaciones, por encima a coste)
  + el paquete básico.

`<PlanScope>` (`src/admin/components/PlanScope.tsx`) pinta el alcance en el catálogo
(`card`) y en el documento (`document`). En el documento, cada parte del combo es una
columna. Los paquetes simples se ven igual que antes.
