# 88 · Sectores al alto de las fotos

En ≥ lg los 7 sectores ocupan exactamente el alto de las fotos de Barcelona y
CDMX: el 01 arranca en su borde superior y el 07 termina en el inferior, con
los sectores repartidos a intervalos iguales (`justify-between`).

- Lista: `self-stretch` en la fila + `pb` igual al pie de foto (gap 0,75rem +
  una línea de caption), para que acabe en la foto y no en el pie.
- Sectores más compactos en ≥ lg: el número va en la línea del título (a la
  izquierda o a la derecha según el lado) y menos aire entre líneas.
- Si el texto es más alto que las fotos (pantallas lg estrechas), las fotos se
  alargan hasta él: `CityFrame` se estira en su fila, con mínimo 4:5
  (`min-h-[125cqw]`, container query sobre la figura) y la imagen en
  `object-cover` (recorta los lados). Así las alturas coinciden siempre.
- Móvil/tablet: sin cambios.
