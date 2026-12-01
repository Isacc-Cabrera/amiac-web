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

## Comandos

Desde la raíz del repo (Node ≥ 22.13; en Windows, Git Bash):

```
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install   # herramientas: sharp, @fontsource, playwright
npm run servir                                   # sitio en http://127.0.0.1:4173/
npm run verificar                                # verificación estática completa (sale 0 si todo OK)
npm run probar                                   # 5 páginas en Chrome, móvil y escritorio
node scripts/probar-navegador.mjs --boletin      # además, el envío del boletín
```

## Actualizar contenido

```
node scripts/importar-contenido.mjs --descargar   # trae académicos, eventos, fotos y PDF de amiac.org
node scripts/optimizar-imagenes.mjs --importadas  # .webp de cada foto nueva y meta.webp = true
node scripts/verificar.mjs html contenido medios presupuesto
```

El contenido vive en `public/assets/js/data.js` y no se edita a mano. Los videos siguen en
`https://amiac.org/multimediaEventos/`.

## Publicar

Con sesión de Netlify (`npx --yes netlify-cli@27.22.0 login`). Primero actualiza la versión de CSS y JS
(`?v=<hash>` en las 5 páginas) para que los navegadores no usen la copia vieja de su caché;
`npm run verificar` falla si se te olvidó:

```
node scripts/versionar.mjs
npm run verificar
npx --yes netlify-cli@27.22.0 deploy --prod --no-build --dir public --site ff6ef1e8-1a63-49e1-99bd-94099e3534ae --message "Actualización del sitio"
```
