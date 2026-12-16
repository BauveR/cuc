# 41 · Lombriz: el plato pasa a bowl

**Rama:** `feat/process-section`

El plato bajo (doc 40) pasa a un bowl de cristal: un cuenco redondo y más hondo.

- **`WORM.plate`:**
  - `radius` 0.62 → 0.56;
  - `depth` 0.1 → 0.3 (el borde sube el triple);
  - `power` 2.6 → 2: perfil parabólico, un cuenco redondo en vez de un fondo plano con el borde levantado.
- **El vidrio** sigue el mismo perfil por fuera (lathe con 12 mm de grosor), así que el bowl se apoya redondeado en el suelo.
- **Cámara** algo más alta (y 1.6, objetivo 0.71) para ver el interior del bowl. El suelo se mantiene en el mismo sitio del lienzo, casi al final de la sección.
- **Comportamiento:** la lombriz cae dentro, resbala por la pared curva y se enrosca en el fondo. Arrastrarla y soltarla funciona igual.

## Verificación
- Siguen pasando los tests del plato (perfil, salida por la normal, cae dentro y queda sobre el cristal) y los de la lombriz.
- En el navegador: cuenco de cristal transparente con la lombriz enroscada en el fondo.
