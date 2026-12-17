# 48 · Caída más rápida

**Rama:** `feat/process-section`

Las gominolas caían demasiado despacio.

- **La causa principal era la amortiguación del aire.** Se aplica en cada subpaso de la física (120 por segundo); con `drag` 0.995 la velocidad bajaba ~45 % cada segundo y nada cogía velocidad, como si cayera en almíbar. Ahora es 0.9993, ≈ −8 % por segundo.
- **Gravedad** de 7 a 12 u/s², más acorde con el tamaño de las gominolas (~1.5 u la lombriz). Ahora se cae al bowl en menos de medio segundo.
- **Corazones:** el tope de velocidad pasa de 5 a 9 u/s. Por encima de la velocidad de caída (~6), así que ya no los frena; solo evita que un choque los lance fuera. El lanzamiento al soltarlos sigue limitado a 3.5 u/s.
- **El rozamiento del suelo** (`friction`) es el que calma las formas en reposo; sigue igual.

## Verificación
- Siguen pasando los tests de caída, reposo, bowl y arrastre.
- En el navegador: la lombriz cae al bowl en menos de medio segundo y los corazones caen a buen ritmo; en reposo se quedan quietos.
