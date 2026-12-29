# 86 · «Cómo trabajamos» continúa la escena 3D

El fondo de Proceso (tone="night") empata con el borde inferior de la escena
synthwave que tiene justo encima, para que se lea como un único plano.

- Color medido en pantalla al final de la escena (borde inferior, tras el
  etalonado): de `#1d063e` en las esquinas (viñeta) a `#240948` en el centro.
  Token `night`: `#0b1730` → `#200946` (también `WIRE.night.background`, la
  niebla de la escena de líneas).
- `Section` tone="night" pasa de transparente a fondo sólido `bg-night`: el
  azul está desde el primer píxel, sin esperar al fundido del fondo fijo. Las
  líneas blancas de la escena de fondo ya no se ven dentro de Proceso.
- `useNightZones` activa la noche desde que la zona asoma por abajo
  (`top bottom`, antes `top 60%`), para que el texto ya salga claro. La escena
  3D de encima es opaca, así que el cambio no se nota en ella.
- Contraste de on-inverse y on-inverse-muted sobre el nuevo azul ≥ 4,5
  (tokens.test.ts).
