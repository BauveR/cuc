"""Recorta cada pez de media-src/fishes.png para el círculo de «Por qué».

Uso:  python3 scripts/split-fishes.py [media-src/fishes.png]
Requiere solo Python 3 y los binarios ffmpeg, avifenc y cwebp (sin numpy/PIL).
Salida: public/images/fish-{1,2,3}.{avif,webp} (transparentes, tamaño nativo).

- Máscara: alfa > 8 (el original ya es transparente).
- Regiones 8-conexas; las 3 mayores son los peces, y cada región pequeña
  (aletas y pelos sueltos) va al pez cuyo recuadro, ampliado, la contiene.
- Cada recorte borra (alfa 0) lo que pertenece a otro pez: los recuadros se
  solapan (cola de uno junto a la aleta de otro).
- Orden de salida: de arriba abajo por el centro del recuadro.
"""
import subprocess, sys, tempfile
from collections import deque
from pathlib import Path

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else 'media-src/fishes.png')
OUT = Path('public/images')
PAD, GROW, FISHES = 6, 30, 3


def decode(path: Path) -> tuple[int, int, bytearray]:
    probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                            'stream=width,height', '-of', 'csv=p=0', str(path)], capture_output=True, text=True, check=True)
    w, h = map(int, probe.stdout.strip().split(','))
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'],
                         capture_output=True, check=True).stdout
    return w, h, bytearray(raw)


def regions(w: int, h: int, rgba: bytearray) -> tuple[list[int], list[list[int]]]:
    """Etiqueta por píxel (-1 = fondo) y, por región, [n, x0, y0, x1, y1]."""
    label = [-1] * (w * h)
    boxes: list[list[int]] = []
    for start in range(w * h):
        if label[start] != -1 or rgba[start * 4 + 3] <= 8:
            continue
        k = len(boxes)
        box = [0, w, h, -1, -1]
        label[start] = k
        queue = deque([start])
        while queue:
            i = queue.popleft()
            x, y = i % w, i // w
            box[0] += 1
            box[1], box[2], box[3], box[4] = min(box[1], x), min(box[2], y), max(box[3], x), max(box[4], y)
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h:
                        j = ny * w + nx
                        if label[j] == -1 and rgba[j * 4 + 3] > 8:
                            label[j] = k
                            queue.append(j)
        boxes.append(box)
    return label, boxes


def main() -> None:
    w, h, rgba = decode(SRC)
    label, boxes = regions(w, h, rgba)
    big = sorted(range(len(boxes)), key=lambda k: -boxes[k][0])[:FISHES]
    owner = {k: k for k in big}
    for k, (_, x0, y0, x1, y1) in enumerate(boxes):
        if k in owner:
            continue
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        inside = [b for b in big if boxes[b][1] - GROW <= cx <= boxes[b][3] + GROW and boxes[b][2] - GROW <= cy <= boxes[b][4] + GROW]
        if inside:  # si no cae en ninguno, es polvo: se descarta
            owner[k] = min(inside, key=lambda b: (cx - (boxes[b][1] + boxes[b][3]) / 2) ** 2 + (cy - (boxes[b][2] + boxes[b][4]) / 2) ** 2)
    fish_box = {b: [w, h, -1, -1] for b in big}
    for k, b in owner.items():
        fb, (_, x0, y0, x1, y1) = fish_box[b], boxes[k]
        fb[:] = [min(fb[0], x0), min(fb[1], y0), max(fb[2], x1), max(fb[3], y1)]
    order = sorted(big, key=lambda b: (fish_box[b][1] + fish_box[b][3]) / 2)
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for n, b in enumerate(order, 1):
            x0, y0 = max(0, fish_box[b][0] - PAD), max(0, fish_box[b][1] - PAD)
            x1, y1 = min(w - 1, fish_box[b][2] + PAD), min(h - 1, fish_box[b][3] + PAD)
            cw, ch = x1 - x0 + 1, y1 - y0 + 1
            crop = bytearray(cw * ch * 4)
            for y in range(y0, y1 + 1):
                for x in range(x0, x1 + 1):
                    i, o = y * w + x, ((y - y0) * cw + (x - x0)) * 4
                    if owner.get(label[i]) == b:
                        crop[o:o + 4] = rgba[i * 4:i * 4 + 4]
            png = Path(tmp) / f'fish-{n}.png'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{cw}x{ch}',
                            '-i', '-', str(png)], input=bytes(crop), check=True)
            subprocess.run(['avifenc', '--ignore-exif', '--ignore-xmp', '-q', '70', str(png), str(OUT / f'fish-{n}.avif')],
                           check=True, capture_output=True)
            subprocess.run(['cwebp', '-quiet', '-metadata', 'none', '-q', '82', '-exact', str(png), '-o', str(OUT / f'fish-{n}.webp')],
                           check=True)
            print(f'fish-{n}: {cw}x{ch} desde ({x0},{y0})')


if __name__ == '__main__':
    main()
