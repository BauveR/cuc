#!/usr/bin/env bash
# Genera los encuadres del vídeo de Integraciones a partir del original (no versionado).
#   Uso: scripts/encode-integrations-video.sh [media-src/integraciones-v2.mov] [foco_x 0..1 = 0.5]
# Requiere ffmpeg, avifenc y cwebp. Salida: public/video/integrations-{landscape-hd,landscape,portrait}.{mp4,avif,webp}
#
# Decisiones (ver docs/19-integrations-video.md):
# - Original (v2): H.264 1920×1080, 60 fps, 2,27 s (136 fotogramas), 9,1 MB;
#   lleva autor y título en metadatos → se eliminan.
# - 60 fps (los 136 fotogramas del original): el vídeo se reparte en ~3,5
#   pantallas de scroll; a 30 fps salía un fotograma cada ~57 px y se notaban
#   saltos. A 60, uno cada ~29 px → avance fluido.
# - TODOS los fotogramas clave (-g 1): el scrub salta a cualquier punto sin
#   decodificar desde el keyframe anterior. Peso: 1920 ~3,4 MB, 1280 ~1,9 MB,
#   vertical ~1,1 MB. En el hero (6,7 s) no era viable.
# - Vertical 9:16 recortado al centro para pantallas en vertical (a pantalla completa).
# - Sin audio y SIN METADATOS (-map_metadata -1, bitexact); faststart.
set -euo pipefail

SRC="${1:-media-src/integraciones-v2.mov}"
FOCUS_X="${2:-0.5}"
OUT="public/video"
mkdir -p "$OUT"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

encode() { # $1 nombre, $2 filtro de vídeo, $3 CRF
  ffmpeg -hide_banner -loglevel error -y -i "$SRC" \
    -map 0:v:0 -an -sn -dn -map_metadata -1 -map_chapters -1 \
    -vf "fps=60,$2,format=yuv420p" \
    -c:v libx264 -profile:v high -preset slow -crf "$3" \
    -g 1 -keyint_min 1 -sc_threshold 0 \
    -movflags +faststart -fflags +bitexact -flags:v +bitexact \
    "$OUT/integrations-$1.mp4"

  # Fotograma inicial (primer paint y fallback sin vídeo): sin metadatos.
  ffmpeg -hide_banner -loglevel error -y -i "$OUT/integrations-$1.mp4" -frames:v 1 \
    -map_metadata -1 "$TMP/$1.png"
  avifenc --ignore-exif --ignore-xmp -q 55 "$TMP/$1.png" "$OUT/integrations-$1.avif" >/dev/null
  cwebp -quiet -metadata none -q 72 "$TMP/$1.png" -o "$OUT/integrations-$1.webp"
}

# Horizontal HD: resolución nativa, escritorio grande/Retina.
encode landscape-hd "null" 28
# Horizontal 1280 px: pantallas medianas.
encode landscape "scale=1280:-2:flags=lanczos" 28
# Vertical 9:16 a altura completa, centrado en FOCUS_X.
encode portrait "crop=trunc(ih*9/32)*2:trunc(ih/2)*2:(iw-trunc(ih*9/32)*2)*${FOCUS_X}:0" 28

ls -l "$OUT"/integrations-*
