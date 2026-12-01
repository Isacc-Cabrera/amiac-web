# Plan para publicar el sitio de AMIAC

Contexto para quien continúe (por ejemplo, Claude Code en esta carpeta): el sitio ya está construido en `public/`
y se revisó en escritorio y móvil. Falta traer el contenido completo de amiac.org, subir el código al GitHub
personal (`Isacc-Cabrera`) y conectar Netlify. No tocar el repo ni la cuenta de Otium.

## Estado actual

- Páginas: Inicio, La Academia, Comunidad, Eventos, Aviso de Privacidad. Menú de 5 opciones sin submenús.
- `public/assets/js/data.js` es una **semilla**: 90 académicos (nombre, número, foto), 22 eventos (título, fecha,
  cartel, video), 3 consejos directivos, Consejo Asesor, 18 presidencias, 18 documentos.
  Faltan: semblanzas, reseñas, expositores y galerías de eventos, y el texto del Aviso de Privacidad.
- Imágenes y PDF se leen por URL desde `https://amiac.org/` (`meta.mediaBase`). No se ha comprobado que amiac.org
  permita cargarlos desde otro dominio; el paso 1 lo resuelve al copiarlos al proyecto.
- El sitio muestra una barra "Vista previa del rediseño" y lleva `noindex` (ver "Antes del lanzamiento").

## Pasos

1. **Importar el contenido completo** (necesita salida a internet hacia amiac.org; Node 18+):
   ```
   node scripts/importar-contenido.mjs --descargar
   ```
   Debe reportar ~90 académicos y ~21 eventos, y "con error: 0" en las descargas. Deja `meta.mediaBase` vacío.
   El importador solo se probó con páginas de ejemplo que imitan la estructura de amiac.org, no contra el sitio real:
   revisar el resultado. Si algo sale vacío, ajustar las funciones `leer*()` (el sitio guarda todo en atributos
   `data-*` de los botones "Ver más" / "Abrir").
2. **Revisar en local**: `npx serve public` y recorrer las 5 páginas. Comprobar: fotos de académicos y consejos,
   semblanza en la ficha, detalle de un evento con video (mp4) y del 8M (YouTube), PDF de estatutos.
3. **Git y GitHub personal**:
   ```
   git init -b main
   git add . && git commit -m "Sitio AMIAC: rediseño 2026"
   gh repo create Isacc-Cabrera/amiac-web --private --source=. --push
   ```
   Usar la identidad personal de git (no la de Otium). Si `public/` supera ~100 MB por las fotos, revisar tamaños.
4. **Netlify** (cuenta personal, equipo `cabrera-angel-isacc`): ver la sección "Netlify" al final de este archivo
   para saber si el proyecto ya existe. Conectar el repo: Netlify → proyecto → Build & deploy → Link repository,
   o `netlify init` / `netlify link` en esta carpeta. Sin comando de build; directorio de publicación `public`.
5. **Verificar el deploy**: abrir la URL, revisar las 5 páginas y la consola del navegador.

## Pendientes de contenido (decide AMIAC)

- Confirmar el correo `contacto@amiac.org` (tomado de las invitaciones) y, si quieren, un teléfono.
- Boletín: el formulario no envía nada todavía. Opción simple: Netlify Forms (`data-netlify="true"` en el `<form>`).
- Videos: se sirven desde `https://amiac.org/multimediaEventos/`. Si el dominio pasa a Netlify hay que alojarlos
  en otro lado (YouTube o almacenamiento externo); son demasiado pesados para el repositorio.
- La cifra "Números de académico otorgados" usa el número más alto del directorio; confirmar que quieran mostrarla.
- El sitio actual dice que el Simposio lo inauguró "Miguel López Portillo"; aquí quedó sin nombre. Confirmar el dato.
- "Cynthia Solís Arredonddo" aparece así en el sitio actual (posible error de captura).

## Antes del lanzamiento en el dominio definitivo

- En `data.js` (o en el importador) poner `meta.vistaPrevia = false` para quitar la barra superior.
- Quitar `<meta name="robots" content="noindex">` de las 5 páginas y el `X-Robots-Tag` de `netlify.toml`.
- Redirecciones de las URL antiguas (`historia-amiac.html`, `eventos.php`, etc.) en `netlify.toml`.

## Netlify

- Proyecto `amiac-rediseno` (id `ff6ef1e8-1a63-49e1-99bd-94099e3534ae`), equipo `cabrera-angel-isacc`.
  URL: https://amiac-rediseno.netlify.app · Panel: https://app.netlify.com/projects/amiac-rediseno
- Publicado con `npx --yes netlify-cli@27.22.0 deploy --prod --no-build --dir public` (paso 14 del
  bundle `blueprints/amiac-terminar-sitio/`). La fecha exacta está en Netlify → Deploys y en
  `git log -1 paso-13`.
- Formulario `boletin` registrado en Netlify Forms (Form detection activada). Las suscripciones se ven
  en Netlify → Forms.
- El repo `Isacc-Cabrera/amiac-web` (privado) **no** está conectado a Netlify: cada publicación es manual
  con el comando de arriba. Conectarlo requiere antes decidir cómo evitar que Netlify instale las
  devDependencies (sharp, playwright) en cada build.

## Pendiente para el lanzamiento en el dominio definitivo

- Quitar la barra de vista previa (`meta.vistaPrevia = false` desde el importador) y el `noindex`
  (meta de las 5 páginas y `X-Robots-Tag` de `netlify.toml`).
- Redirecciones de las URL antiguas (`historia-amiac.html`, `eventos.php` y las demás URL antiguas de amiac.org) en `netlify.toml`.
- Confirmar con AMIAC: correo de contacto, cifra de números de académico, inaugurador del Simposio,
  "Cynthia Solís Arredonddo" y el texto del Aviso de Privacidad aplicable al boletín.
- Alojar los videos fuera de amiac.org antes de cambiar el dominio.
