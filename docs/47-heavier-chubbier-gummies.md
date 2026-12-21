# 47 · Gominolas más grandes y gorditas; corazones con el peso de la lombriz

**Rama:** `feat/process-section`

## Peso
Antes, en cada choque un punto de la lombriz y un corazón se apartaban a partes iguales. Como la lombriz tiene 16 puntos, el corazón se llevaba muchos empujones y se veía ligero, flotando encima.

Ahora cada corazón pesa lo que la lombriz entera (`HEARTS.mass` = 16 puntos). En el choque punto-corazón, el punto se lleva 16/17 de la corrección y el corazón 1/17. Así el corazón aparta a la lombriz y se asienta en el bowl. Entre corazones se reparte igual.

- `wormPoint.keep(a, b, len, exact, shareA)`: corrección repartida por pesos (por defecto, 0.5).

## Tamaño y forma
- **Lombriz:**
  - más gordita: radio 0.05 → 0.07;
  - más larga: `WORM.size` = 1.25 escala la forma del modelo. `wormShape()` devuelve los puntos y las longitudes ya escalados.
- **Corazones:**
  - más grandes: escala 0.5 → 0.66, radio de choque 0.1 → 0.13;
  - más abultados: el modelo es plano, así que se engorda de canto ×2 (`HEARTS.puff`), tipo gominola.
- **Bowl** algo mayor para que quepan: radio 0.56 → 0.64, profundidad 0.3 → 0.32. Los corazones aparecen algo más repartidos (`spawn.spread` 0.2).

## Verificación
- Siguen pasando los tests del bowl, la cadena, el plato, el arrastre y el tubo: 437 en total.
- En el navegador: lombriz gruesa, corazones grandes y abultados, todo asentado dentro del bowl.
