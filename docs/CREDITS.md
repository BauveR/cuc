# Créditos de imágenes

Fotografías de [Pexels](https://www.pexels.com), bajo la
[Licencia Pexels](https://www.pexels.com/license/): uso gratuito, también
comercial, sin atribución obligatoria. No se permite revenderlas sin
modificar ni sugerir respaldo de las personas que aparecen. Se acredita
igualmente por buena práctica y trazabilidad.

| Archivo (`public/images/`) | Descripción | Autor | Origen |
| -------------------------- | ----------- | ----- | ------ |
| `team-*` | Equipo revisando documentos | Ivan S | https://www.pexels.com/photo/8117465/ |

## Procesado

- Descargadas a 2400 px (JPEG) el 2026-11-27, con autorización del responsable del proyecto.
- Convertidas a **AVIF** (`avifenc -q 55`) y **WebP** (`cwebp -q 75`) en 640 / 1280 / 1920 px.
- **Metadatos eliminados** (EXIF/XMP: cámara, GPS…) en la conversión.
- Los JPEG originales no se versionan.

## Fotografía propia

- `public/images/city-*`: fotos del responsable del proyecto (Barcelona y
  Ciudad de México al atardecer), recortadas a 4:5 y **sin metadatos** (los
  originales llevaban GPS, modelo y fecha; ver `docs/20-sectors-cities.md`).

## Ilustración

- `public/images/fish-*`: «Le Rouillé, Le Cerise, Le Léopard», de
  François-Nicolas Martinet (1780), en *Histoire naturelle des dorades de la
  Chine*. Fuente: Internet Archive / Harvard University. **Dominio público**
  (obra de 1780; el autor murió en 1804). Recoloreada en violeta
  (`media-src/fishes.png`) y recortada pez a pez con `scripts/split-fishes.py`
  (ver `docs/83-why-fishes.md`).

- `public/images/plate-*`: lámina «Plate 20» (langosta y conchas de nautilo),
  recoloreada en violeta (`media-src/pdia-…png`), 640 y 1157 px sin metadatos
  (ver `docs/85-closing-section.md`).
  TODO(créditos): confirmar obra, autor y licencia de la lámina original.

## Vídeo

- `public/video/hero-*`: grabación propia del responsable del proyecto,
  recodificada sin audio ni metadatos (ver `docs/13-hero-video.md`).

## Otros recursos

- Tipografía Inter (Rasmus Andersson), licencia SIL Open Font License 1.1,
  vía `@fontsource-variable/inter`.
- Póster del hero y `og-image.jpg`: generados para el proyecto (provisionales).

## Modelos 3D

- `public/models/escena-*.glb`: la cabeza del David procede del escaneo del
  vaciado en yeso KAS2232 de SMK – Statens Museum for Kunst (SMK Open,
  dominio público). El resto de la geometría es propio.
