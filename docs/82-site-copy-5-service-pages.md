# 82 · Textos definitivos (5/5): una página por servicio

Cinco páginas con URL propia, con el título y la descripción para Google del
documento de textos:

| Ruta | Servicio | Secciones tras la cabecera |
| --- | --- | --- |
| `/desarrollo-web` | Web y desarrollo | Por qué CUC Hearts |
| `/seo-local` | SEO | SEO |
| `/agentes-ia` | IA aplicada | Sectores |
| `/automatizacion` | Automatización | Integraciones (escena 3D) |
| `/datos-y-reportes` | Datos y reportes | Integraciones (escena 3D) |

Todas siguen con Proceso, Confianza y el cierre «¿Hablamos…?». No hay texto
nuevo: la cabecera (único h1) usa la categoría, la afirmación y la
descripción del servicio; el resto es contenido de la home. Las secciones de
cada página se cambian en `src/content/es/pages.ts` (`related`).

## Cómo funciona

- **Contenido**: `content.pages` (`ServicePage` en `service-types.ts`).
- **Cliente**: `App` elige la página por `location.pathname` (`pageFor` en
  `src/lib/route.ts`); sin router. En las páginas de servicio no hay
  cortinilla de entrada ni personaje 3D (son de la portada), y el menú, el pie
  y el logotipo apuntan a la home (`/#servicios`, `/`).
- **Servicios** (home): cada afirmación enlaza a su página.
- **Build** (`seo-plugin.ts` + `service-pages.ts`): tras escribir `dist/`, se
  copia `index.html` a `dist/<ruta>/index.html` cambiando `<title>`,
  descripción, canonical, Open Graph y Twitter. Google ve los datos de cada
  página sin ejecutar JavaScript. El build falla si el HTML no tiene lo que
  hay que sustituir.
- **Sitemap**: la home y las cinco páginas.
- **Menú móvil**: `useAnchorNavigation` navega con normalidad si el destino no
  es un ancla de la página actual.

## Comprobar tras desplegar

Que Vercel sirve `/seo-local` (sin barra final) desde `seo-local/index.html`
y que el HTML trae su título (ver código fuente, no el inspector).
