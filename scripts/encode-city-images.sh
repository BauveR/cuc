#!/usr/bin/env bash
# Genera las fotos de ciudad de Sectores a partir de los originales (no versionados).
#   Uso: scripts/encode-city-images.sh
# Requiere ffmpeg, avifenc y cwebp. Salida: public/images/city-{barcelona,cdmx}-{640,1280,1920}.{avif,webp}
#
# Decisiones (ver docs/20-sectors-cities.md):
# - Originales de iPhone con GPS, modelo y fecha en EXIF → se decodifican a PNG
#   (ffmpeg no copia EXIF) y avifenc/cwebp se llaman sin metadatos.
# - Mismo encuadre 4:5 vertical para las dos (pareja simétrica):
#   Barcelona (3024×4032): se recorta el cielo, queda la parte baja (Sagrada Familia y mar).
#   CDMX (4032×3024): ventana 4:5 centrada en Reforma (sol + Ángel).
set -euo pipefail

OUT="public/images"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

encode() { # $1 id, $2 original, $3 filtro de recorte
  ffmpeg -hide_banner -loglevel error -y -i "$2" -map_metadata -1 -vf "$3" -frames:v 1 "$TMP/$1.png"
  for w in 640 1280 1920; do
    ffmpeg -hide_banner -loglevel error -y -i "$TMP/$1.png" -vf "scale=$w:$((w * 5 / 4)):flags=lanczos" "$TMP/$1-$w.png"
    avifenc --ignore-exif --ignore-xmp -q 60 "$TMP/$1-$w.png" "$OUT/$1-$w.avif" >/dev/null
    cwebp -quiet -metadata none -q 78 "$TMP/$1-$w.png" -o "$OUT/$1-$w.webp"
  done
}

# 4:5 → ancho = alto · 4/5 (o alto = ancho · 5/4), pares.
encode city-barcelona media-src/sectors-barcelona.jpeg "crop=iw:trunc(iw*5/8)*2:0:ih-trunc(iw*5/8)*2"
encode city-cdmx media-src/sectors-cdmx.jpg "crop=trunc(ih*2/5)*2:ih:(iw-trunc(ih*2/5)*2)/2:0"

ls -l "$OUT"/city-*
