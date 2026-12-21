"""Separa la foto del espejo en 3 capas para el parallax de Servicios.

Uso:  python3 scripts/split-parallax-layers.py [media-src/parallax-mirror.jpg]
Requiere numpy, opencv-python-headless, scipy y los binarios avifenc + cwebp.
Salida: public/images/parallax-{back,wall,front}-{640,1280,1920}.{avif,webp}

Capas (ver docs/15-parallax.md):
- front: espejo + poste. Aro por color (naranja saturado) → envolvente convexa
  + elipse ajustada; poste por bordes ajustados a recta (la sombra lo corta).
- wall:  pared izquierda. Borde por fila contra el cielo claro; bajo el alero,
  puntos fijados a mano siguiendo el canalón.
- back:  el resto, con lo tapado por front/wall reconstruido (relleno push-pull)
  para que no aparezcan huecos al desplazar las capas.
Coordenadas de referencia en un lienzo 1000×1500 (escaladas a la salida).
"""
import subprocess, sys, tempfile
from pathlib import Path
import cv2
import numpy as np
from scipy import ndimage as ndi

W, H, K = 1920, 2880, 1.92  # salida 2:3; K = escala desde la referencia 1000 px
WIDTHS = (640, 1280, 1920)
OUT = Path('public/images')
# Borde de la pared bajo el alero (referencia): (y, x), interpolado.
WALL_TAIL = [(1175, 266), (1200, 232), (1400, 226), (1500, 212)]
# Contorno exterior del espejo (aro + visera), referencia (x, y).
MIRROR = [(417, 467), (423, 380), (453, 307), (500, 260), (580, 233), (650, 262), (713, 313),
          (780, 400), (830, 533), (820, 573), (817, 613), (813, 720), (780, 800), (733, 830),
          (660, 827), (580, 787), (500, 720), (447, 613)]


def front_mask(hsv: np.ndarray) -> np.ndarray:
    h, s, v = (hsv[..., i].astype(int) for i in range(3))
    loose = (h <= 24) & (s > 110) & (v > 40)
    # Contorno del espejo trazado a mano; en la franja del borde manda el color.
    outline = np.zeros(h.shape, np.uint8)
    cv2.fillPoly(outline, [(np.array(MIRROR) * K).astype(np.int32)], 1)
    grow = cv2.dilate(outline, np.ones((int(10 * K),) * 2, np.uint8))
    core = cv2.erode(outline, np.ones((int(12 * K),) * 2, np.uint8))
    mask = (core | (grow & loose)).astype(np.uint8)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    x0, x1 = int(500 * K), int(610 * K)
    rows = [(y, *np.nonzero(loose[y, x0:x1])[0][[0, -1]] + x0)
            for y in range(int(760 * K), H) if loose[y, x0:x1].sum() > 30 * K]
    ys, ls, rs = (np.array(c, float) for c in zip(*rows))
    fit = lambda xs: np.polyfit(ys[np.abs(xs - np.median(xs)) < 15 * K], xs[np.abs(xs - np.median(xs)) < 15 * K], 1)
    pl, pr = fit(ls), fit(rs)
    top = 740 * K
    pole = [[np.polyval(pl, top), top], [np.polyval(pr, top), top], [np.polyval(pr, H), H], [np.polyval(pl, H), H]]
    cv2.fillConvexPoly(mask, np.array(pole, np.int32), 1)
    return mask


def wall_mask(hsv: np.ndarray) -> np.ndarray:
    s, v = hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    bright = (v > 165) & (s < 80)
    split = int(WALL_TAIL[0][0] * K)
    edge = np.array([int(150 * K) + np.argmax(bright[y, int(150 * K):int(520 * K)]) for y in range(split)])
    edge = ndi.median_filter(edge, size=int(15 * K))
    ty, tx = zip(*WALL_TAIL)
    tail = np.interp(np.arange(split, H), np.array(ty) * K, np.array(tx) * K)
    edge = np.concatenate([edge, tail])
    return (np.arange(W)[None, :] < edge[:, None]).astype(np.uint8)


def fill(img: np.ndarray, hole: np.ndarray) -> np.ndarray:
    """Push-pull: rellena el hueco con medias ponderadas de una pirámide
    (difuso y sin vetas; solo se ve en la franja que destapa el parallax)."""
    known = (1 - hole).astype(np.float32)[..., None]
    levels = [(img.astype(np.float32) * known, known)]
    while min(levels[-1][1].shape[:2]) > 8:
        i, w = levels[-1]
        levels.append((cv2.pyrDown(i), cv2.pyrDown(w)[..., None]))
    est = levels[-1][0] / np.maximum(levels[-1][1], 1e-6)
    for i, w in reversed(levels[:-1]):
        up = cv2.pyrUp(est, dstsize=(i.shape[1], i.shape[0]))
        est = i + (1 - np.clip(w, 0, 1)) * up  # i va premultiplicado por w
    return np.where(hole[..., None] > 0, est, img).clip(0, 255).astype(np.uint8)


def rgba(img: np.ndarray, mask: np.ndarray) -> np.ndarray:
    alpha = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 1.2)
    out = np.dstack([img, (alpha * 255).astype(np.uint8)])
    out[alpha == 0, :3] = 0  # píxeles invisibles a negro: comprime mejor
    return out


def encode(name: str, layer: np.ndarray, tmp: Path) -> None:
    for w in WIDTHS:
        png = tmp / f'{name}-{w}.png'
        cv2.imwrite(str(png), cv2.resize(layer, (w, w * 3 // 2), interpolation=cv2.INTER_AREA))
        dst = OUT / f'parallax-{name}-{w}'
        subprocess.run(['avifenc', '--ignore-exif', '--ignore-xmp', '-q', '55', png, f'{dst}.avif'],
                       check=True, capture_output=True)
        subprocess.run(['cwebp', '-quiet', '-metadata', 'none', '-q', '75', '-alpha_q', '85',
                        png, '-o', f'{dst}.webp'], check=True)


def main(src: str) -> None:
    img = cv2.resize(cv2.imread(src), (W, H), interpolation=cv2.INTER_AREA)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    front, wall = front_mask(hsv), wall_mask(hsv)
    wall[front > 0] = 0
    hole = cv2.dilate(np.maximum(front, wall), np.ones((9, 9), np.uint8))
    back = fill(img, hole)
    with tempfile.TemporaryDirectory() as t:
        for name, layer in (('back', back), ('wall', rgba(img, wall)), ('front', rgba(img, front))):
            encode(name, layer, Path(t))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'media-src/parallax-mirror.jpg')
