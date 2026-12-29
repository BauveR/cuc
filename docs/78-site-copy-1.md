# 78 · Textos definitivos (1/5): lo que ya existe

Primer paso de la corrección de textos del sitio según el documento «Data
Correcta website». Marca: **CUC Hearts**. Sustituye a la rama sin fusionar
`feat/seo-quick-wins` (otro enfoque de portada y meta); de ella solo se
reaprovecha el test de longitud de título y descripción.

## Cambios

| Zona | Cambio |
| --- | --- |
| Marca | `[NOMBRE]` → CUC Hearts; lema «Webs, SEO y agentes de IA para pymes»; ubicación «Barcelona y Ciudad de México» |
| Google | Título (58 car.) y descripción (137 car.) del documento; alt de la imagen OG |
| Portada | Nuevo subtítulo bajo el titular (`HeroContent.subtitle`); entrada más larga |
| Por qué CUC Hearts | Etiqueta nueva; sale «A tu medida»; Control, Talento y Cercanía con el texto nuevo |
| Integraciones | Sale A3; nueva categoría «SEO y analítica» (5.ª tarjeta, abajo a la derecha en ≥ lg) |
| Proceso | Acompañamiento: 12 meses de soporte y después cuota fija |
| Sectores | Descripciones nuevas y 7.º sector, Inmobiliarias |
| Cierre (Contacto) | Entrada nueva |
| Menú | Servicios · SEO · Integraciones · Proceso · Sectores · Planes · Contacto |
| Pie | Lema y ciudades bajo la marca; «© año CUC Hearts» |

SEO y Planes van en el menú desde ya (`SECTION_IDS.seo`, `SECTION_IDS.plans`),
aunque sus secciones llegan después. Casos sigue visible, fuera del menú.

## Pendiente (siguientes pasos)

2. Sección Servicios con los 5 servicios (y JSON-LD con ellos).
3. Sección SEO.
4. Sección Confianza.
5. Páginas por servicio (`/desarrollo-web`, `/seo-local`, …).

Fuera de esta serie: Planes y precios (por trabajar) y los textos del
formulario de contacto (en `feat/contact-resend`, con Resend).
