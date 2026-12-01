# AMIAC — sitio web (rediseño 2026)

Sitio estático de la Academia Mexicana de Informática, A.C. Sin framework ni paso de build: HTML, CSS y JavaScript.

## Estructura

```
public/                    Lo que publica Netlify
  index.html               Inicio
  academia.html            Historia, Misión y Visión, Línea de tiempo, Estatutos, Publicaciones
  comunidad.html           Consejo Directivo (por periodo), Consejo Asesor, Académicos Miembros
  eventos.html             Próximo evento, último evento, listado con filtros y detalle
  aviso-privacidad.html
  assets/css/styles.css    Estilos (colores y tipografía en :root)
  assets/js/site.js        Encabezado, pie y render de cada página
  assets/js/data.js        Contenido (académicos, eventos, consejos, documentos)
  assets/img/              Logo, emblema e ilustración
scripts/
  importar-contenido.mjs   Lee amiac.org y regenera data.js (y descarga imágenes/PDF con --descargar)
  semilla.py               Contenido base capturado el 30-nov-2026 (respaldo)
netlify.toml               publish = "public", cabeceras
PLAN.md                    Pasos pendientes para publicar
```

## Ver en local

```
npx serve public        # o: python -m http.server 8080 --directory public
```

## Actualizar contenido

```
node scripts/importar-contenido.mjs --descargar
```

El contenido vive en `public/assets/js/data.js`. `meta.mediaBase` indica de dónde se leen imágenes y PDF:
`https://amiac.org/` (se leen del sitio actual) o vacío (están copiados en `public/`).
