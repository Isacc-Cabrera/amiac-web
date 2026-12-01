---
description: Convenciones de HTML, CSS y JavaScript del sitio publicado en public/
paths:
  - "public/**"
---

# Estilos y JS del sitio (public/)

- `site.js` es ES5 dentro de una IIFE con `"use strict"`: `var` y `function`; nada de `=>`,
  `let`/`const`, `class`, acento grave, `...`, `async`/`await` ni `import`. `node scripts/verificar.mjs html`
  lo revisa.
- Nombres en español para clases, ids y funciones (`listo`, `conImagen`, `.esqueleto-linea`).
- DOM solo con `h(tag, attrs, ...hijos)`, `vaciar(el)` y `listo(el)`. Nunca `innerHTML` con datos de
  `window.AMIAC_DATA`.
- Cada contenedor que llena site.js empieza en el HTML con `aria-busy="true"` y esqueletos
  (`data-esqueleto aria-hidden="true"`); el código que lo llena lo pasa por `listo()`.
- Colores, sombras, espacios y tiempos salen de los tokens de `:root`; no agregues hex sueltos para
  colores nuevos y no cambies los valores de marca (`--marino`, `--acento` y los demás tokens originales).
- Todo `animation`/`transition` usa `--dur`, `--dur-rapida` y `--curva` y queda anulado dentro de
  `@media (prefers-reduced-motion: reduce)`.
- Selectores de atributo con comillas dobles: `.btn[aria-busy="true"]` (las verificaciones los buscan así).
- Contraste: texto sobre fondo ≥ 4.5:1; los mensajes `.nota-exito`/`.nota-error` van en texto blanco
  sobre `--exito`/`--error`, nunca texto verde sobre `--tinte` (4.31:1, no pasa).
- Imágenes nuevas en el HTML: `width` y `height` siempre; bajo el pliegue `loading="lazy"
  decoding="async"`; la de portada `fetchpriority="high"` sin `lazy`.
- No edites `assets/js/data.js` a mano.
- Las 5 páginas conservan `<html lang="es-MX">`, `<meta name="robots" content="noindex">`,
  `<body data-page="…">` y cargan `assets/js/data.js` antes que `assets/js/site.js`, ambos con `defer`.
