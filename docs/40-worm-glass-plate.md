# 40 · Lombriz: cae sobre un plato curvo de cristal

**Rama:** `feat/process-section`

## Comportamiento
Debajo de la lombriz hay un plato de cristal bajo y curvo, casi plano en el centro y con el borde levantado. Ya está ahí mientras la lombriz flota de frente.

- **Al caer:** rebota sobre el cristal, resbala por la curva hacia el fondo y se enrosca en el centro.
- **Arrastrándola:** si se suelta fuera del plato, cae al suelo de alrededor; el labio del borde la puede parar.
- **Sombra:** la de la lombriz se ve a través del vidrio.

## Física (`plateSurface.ts`, sin three)
- **`plateHeight(x, z)`:**
  - dentro del plato: `base + depth · (r/R)^power` (con `power` 2.6, el centro es casi plano);
  - en el labio: la altura del borde;
  - fuera: el suelo (0).
- **`settle(p, radius)`:** si un punto se hunde, lo saca a lo largo de la normal de la superficie, calculada por diferencias finitas. Por eso resbala hacia el fondo en vez de quedarse pegado a la pared. En el escalón del labio solo sube.
- **`WormChain`:** recibe la superficie (`ground`; por defecto el plato, plana en los tests de la cuerda) y la usa al integrar (impacto, rebote y rozamiento) y en cada iteración del solver.
- **Profundidad:** el límite pasa a [−0.75, 0.42] para que quepa en el plato. El plato está algo hacia el fondo (`center` z −0.15) para que su borde delantero no se corte por abajo.

## Cristal (`plateMesh.ts`)
- **Malla:** `LatheGeometry` del perfil: cara de arriba, labio redondeado y cara de abajo, con 12 mm de vidrio.
- **Material:** `MeshPhysicalMaterial` blanco, transparente, con barniz y reflejos del RoomEnvironment.
- **Orden de dibujo:** la pared de atrás va antes que la lombriz (`renderOrder` 0, opacidad 0.22) y la cara de delante después (3, opacidad 0.16). Así la lombriz se ve dentro y el borde delantero brilla por encima.
- **Sombra:** el plato no proyecta sombra.
- **`wormParts.wormScenery`:** reúne plato, sombra y luces (con su `dispose`).

Los parámetros están en `WORM.plate` (`center`, `radius`, `depth`, `base`, `lip`, `power`).

## Verificación
- Tests:
  - perfil: centro casi plano, borde a `base + depth`, fuera el suelo;
  - un punto hundido en la pared sale hacia arriba y hacia el centro;
  - la lombriz cae dentro del plato y queda sobre el cristal;
  - siguen pasando cuerda, arrastre, tubo e input.
- En el navegador:
  - el plato se ve fino y transparente, con su borde;
  - la lombriz cae dentro y se enrosca en el centro;
  - sin errores en la consola.
