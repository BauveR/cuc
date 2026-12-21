# 59 · Paquetes de agente en España, mantenimiento con IA y paquetes de expansión

## Qué cambia

| Paquete | Mensual | Pago único | Mantenimiento (mes 13+) | Conversaciones |
|---|---|---|---|---|
| es-basic | 109 € | 1.190 € | 25 € | sin agente de IA |
| **es-agent** (nuevo) | 89 € | 979 € | **50 €** | límite 1.000/mes, también en mantenimiento |
| **es-combo** (nuevo) | 179 € | 1.949 € | **69 €** | límite 1.000/mes, también en mantenimiento |

- es-combo cuesta 19 €/mes menos que es-basic + es-agent por separado (198 €).
- El mantenimiento de 69 € del combo equivale a 50 € del agente + 25 € del básico, con un 8 % de descuento.
- es-basic sigue siendo el primer paquete de España, así que los clientes nuevos de España siguen recibiendo es-basic por defecto.
- Hay tres nuevas mejoras mensuales, los paquetes de expansión (rango mín / sugerido / máx):

| Paquete | España | México |
|---|---|---|
| +500 conversaciones | 25 / **29** / 35 € | 450 / **490** / 590 MXN |
| +1.000 conversaciones | 42 / **49** / 59 € | 690 / **790** / 950 MXN |
| +2.500 conversaciones | 89 / **99** / 119 € | 1.390 / **1.590** / 1.890 MXN |

## Rentabilidad

### Supuestos

- **Conversación tipo:** 8 turnos, con 24.000 tokens leídos de caché, 6.000 de entrada nueva y 2.400 de respuesta.
- **Reparto de modelos:** Claude Haiku 5.5 atiende el 85 % de las conversaciones y Claude Sonnet 5.5 el 15 % complejo. Cuesta unos 0,0067 € por conversación.
- **Todo con Sonnet 5.5:** cuesta unos 0,035 € por conversación.
- **Precios de modelos:** tarifa oficial de Anthropic a 21-12-2026.
- **Cambio:** 1 USD ≈ 0,90 €, sin verificar.
- **Comisión de cobro:** 1,5 % + 0,25 € por pago.
- **Fuera del cálculo:** IVA e impuestos. La infraestructura y WhatsApp tampoco entran, porque se repercuten al cliente a coste + 15 %.

### Margen mensual

| Escenario (1.000 conversaciones) | es-agent | es-combo |
|---|---|---|
| Año 1 · reparto de modelos | ~81 € (91 %) | ~169 € (95 %) |
| Año 1 · todo Sonnet | ~53 € (59 %) | ~142 € (79 %) |
| Mantenimiento · reparto de modelos | ~42 € (85 %) | ~61 € (89 %) |
| Mantenimiento · todo Sonnet | ~14 € (29 %) | ~33 € (48 %) |

Con 20 € de mantenimiento, el año 2 daba pérdidas si el agente funcionaba todo con Sonnet (−15 € al mes). Con 50 € y un límite de conversaciones ya no hay escenario con pérdidas.

### Margen anual de es-agent con reparto de modelos

- **Año 1:** 1.068 € facturados. Quedan unos 970 € después de IA y comisiones, y unos 520 € si se descuentan 10 h de implantación a 45 €/h.
- **Año 2:** 600 € facturados. Quedan unos 510 € (85 %).

### Margen de los paquetes de expansión

| Paquete | Reparto de modelos | Todo Sonnet |
|---|---|---|
| +500 · 29 € | 88 % | 40 % |
| +1.000 · 49 € | 86 % | 29 % |
| +2.500 · 99 € | 83 % | 13 % |

El reparto de modelos es la condición que hace funcionar estos precios. Los volúmenes por encima de 2.500 conversaciones se presupuestan a medida.

## Pendiente

- Decidir si los agentes de México (mx-agent, mx-combo) deben tener también un límite en mantenimiento; hoy incluyen 1.500 conversaciones.
- Validar el supuesto de tokens por conversación con conversaciones reales.
