# 90 · Planes y precios

Nueva sección `#planes` entre Servicios (escena 3D) y Cómo trabajamos. El
enlace «Planes» del menú ya apuntaba aquí.

## Transición

Tono `night`: el mismo azul sólido (`#200946`) que el borde inferior de la
escena synthwave y que Cómo trabajamos, así que se lee escena → Planes →
Proceso sin cortes. La noche se activa en cuanto asoma (useNightZones).
Mientras el lienzo 3D no ha dibujado se ve el fotograma fijo antiguo (oficina
de día) y ahí sí hay salto: pendiente sustituir ese póster (ya estaba en la
lista).

## Precios

- Importes leídos de `src/content/es/budget/plans.ts`, la misma fuente que el
  gestor de presupuestos (`features/plans/pricing.ts`): cuota mensual, pago
  único y mantenimiento desde el mes 13. Solo la tarifa cerrada: el gestor no
  guarda márgenes en los planes y de `markets.ts` (datos fiscales) no se
  importa nada.
- Textos públicos propios (`src/content/es/plans.ts`): nombres, resumen sin
  jerga interna, «Ahorras {x}/mes» calculado (agente + paquete − combo = 19 € /
  390 MXN), y una cuarta tarjeta «A medida — Presupuesto cerrado».
  Las listas «Incluye» son las del gestor; el combo las resume en una línea.
- Mercado: selector España (€) / México (MXN). Por defecto según la zona
  horaria del navegador (zonas de México → MXN; resto → €). Sin geolocalización
  ni cabeceras del servidor. Pie con el IVA del mercado (21 % / 16 %).

## Diseño

Tarjetas de cristal sobre el azul: velo claro 6 % (combo 11 %), blur, borde
fino, y un acento por plan con la paleta de la escena (cian, rosa neón, sol,
violeta) en la línea superior, el halo, los puntos de la lista y la sombra.
El combo lleva etiqueta, botón relleno y sube 1 rem en ≥ xl.

Al bajar, las tarjetas suben y se funden una tras otra ligadas al scroll
(`usePlanReveal`, scrub). Reduced-motion: visibles desde el inicio.

Borrador de textos: título «Sabes lo que pagas desde el primer día» y
resúmenes escritos aquí; la entradilla es la del documento de textos.
