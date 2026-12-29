# 84 · Servicios sobre la escena 3D

Los servicios pasan a las tarjetas de cristal sobre la escena 3D (oficina →
synthwave) que antes llevaba Integraciones. Textos sin cambios
(`src/content/es/services.ts`).

- `ServicesSection` = `ScrubSceneStage` + `ServicesGlass`: titular arriba a la
  izquierda y un servicio por tarjeta (índice, categoría, afirmación enlazada a
  su página, descripción), alternando derecha/izquierda; aparecen con el scroll
  (`useGlassSequence`). La lista editorial de 12 columnas desaparece.
- Estilos de cristal compartidos en `src/sections/glass.ts` (los usan
  Servicios e Integraciones).
- La sección ocupa el sitio de Integraciones en la home: Intro, SEO, Por qué,
  **Servicios**, Proceso…
- Integraciones sale de la home y del menú; su contenido y componente se
  quedan para recolocarla. Sigue en las páginas de automatización y datos.
