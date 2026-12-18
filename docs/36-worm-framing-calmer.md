# 36 · Lombriz: no se corta abajo y late más suave

**Rama:** `feat/process-section`

## Por qué se cortaba
Había dos causas:
- **Perspectiva.** El suelo estaba al 91 % del lienzo, y lo que queda más cerca de la cámara (z > 0) se proyecta más abajo. Si caía o el cursor la empujaba hacia delante, se salía por el borde inferior del lienzo.
- **Máscara.** La de arriba (30 %) fundía parte de la forma inicial.

## Arreglo
- **Cámara:** el objetivo baja a y = 0.68, así que el suelo queda al ~85 % y hay margen abajo.
- **Profundidad acotada:** `fall.depth` = [−0.3, 0.1]. La cadena no se acerca más de 0.1 a la cámara, ni al caer ni al empujarla.
- **Forma inicial más baja** (`start.top` 1.25) y máscara de solo el 15 %.

## Latido más natural
- **Boing de la caída:** muelle muy amortiguado (`[40, 5.5]`, ζ ≈ 0.43), con un solo rebote visible, impulso pequeño (`kick` 0.015) y tope bajo (±8 %).
- **Temblor de la superficie:** más lento (`speed` 0.25) y bastante más pequeño (`max` 0.004, `impact` 0.0012, `poke` 0.0015, `rest` 0.0004).
- **Flotación de antes de caer:** más corta (`bob` 0.015).

## Verificación
- Test nuevo: empujada hacia la cámara, ningún punto pasa de `depth[1]`.
- En el navegador, tras caer y empujarla con el cursor, reposa entera con margen bajo ella.
