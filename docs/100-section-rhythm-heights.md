# 100 · Fase 1, paso 2: alturas de sección más equilibradas

Parte de la Fase 1 del análisis de ritmo: alturas y entradas orquestadas.

## Medidas (escritorio, en pantallas)

| Sección | Antes | Ahora |
|---|---|---|
| SEO | 0,62 | **1,00** |
| Por qué | 7,11 | **4,11** |
| Total de la página | 18,4 | **15,8** |

El resto no cambia: hero 1, Servicios 3,5, Planes 1, Proceso 1,06,
Sectores 1,24, Casos 1,11 y Contacto 1,47.

## Qué cambia

- **Por qué** (`WhySection`): el recorrido fijo pasa de 700svh a 400svh para
  sus 7 pasos (titular y 6 valores), unas 0,57 pantallas por paso. Antes
  ocupaba el 39 % de la página y el scroll se sentía secuestrado.
  - El relevo (`useStepRelay`) y el nado de los peces (`useSwim`) van en
    proporción al recorrido, así que se ajustan solos.
  - El personaje sigue aterrizando en la misma pieza.
- **SEO**: en escritorio ocupa una pantalla completa (`lg:min-h-svh`), con el
  contenido centrado. Ya no se lee como un trozo suelto entre el hero y Por
  qué, y deja sitio a la entrada en cascada del paso 3.
- El vuelo del personaje entre secciones se mantiene como estaba, por decisión
  del usuario.

## Comprobado

- Navegador: SEO centrada en su pantalla; en Por qué los valores se relevan
  con tiempo de lectura (Control, Cercanía…).
- `npm run check` en verde.
