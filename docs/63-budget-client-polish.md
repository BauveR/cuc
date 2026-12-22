# 63 · Presupuesto: detalles que ve el cliente

Revisión del documento y del editor de presupuestos antes de enseñarlo a clientes. Un
commit por punto.

## Decimales en dinero

Antes: «50.052,8 MXN», «4.907,2 MXN». Ahora `formatAmount` redondea a céntimos y muestra
**0 decimales si el importe es exacto** («1.308 €») o **siempre 2** si no («50.052,80 MXN»).
Los porcentajes siguen con hasta un decimal («9,5 %»).
