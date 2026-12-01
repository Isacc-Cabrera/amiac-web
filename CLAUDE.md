# AMIAC — sitio web (rediseño 2026)

Sitio estático de la Academia Mexicana de Informática, A.C. (AMIAC): HTML, CSS y JavaScript ES5 sin
framework ni paso de build. Netlify publica `public/` tal cual en https://amiac-rediseno.netlify.app
(vista previa con `noindex`; amiac.org sigue siendo el sitio oficial).

## Comandos

Todos desde la raíz del repo, en Git Bash. Node ≥ 22.13 (`.nvmrc` = 24).

| Tarea | Comando |
|---|---|
| Instalar herramientas | `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install` |
| Verificación estática completa | `npm run verificar` (= `node scripts/verificar.mjs todo`) |
| Verificar grupos sueltos | `node scripts/verificar.mjs html tokens` (grupos abajo) |
| Sintaxis de site.js | `node --check public/assets/js/site.js` |
| Servidor local | `npm run servir` → http://127.0.0.1:4173/ · otro puerto: `node scripts/servir.mjs 8080` |
| Prueba en navegador | `npm run probar` · con el boletín: `node scripts/probar-navegador.mjs --boletin` |
| Importar contenido de amiac.org | `node scripts/importar-contenido.mjs --descargar` |
| WebP de medios importados | `node scripts/optimizar-imagenes.mjs --importadas` |
| AVIF/WebP de mapa y emblema | `node scripts/optimizar-imagenes.mjs --estaticas` |
| Copiar fuentes woff2 | `node scripts/copiar-fuentes.mjs` |
| Versión de CSS y JS (`?v=<hash>`) | `node scripts/versionar.mjs` — córrelo tras cambiar styles.css, site.js o data.js; `verificar html` falla si quedó viejo |
| Publicar (solo con permiso) | `npx --yes netlify-cli@27.22.0 deploy --prod --no-build --dir public --site ff6ef1e8-1a63-49e1-99bd-94099e3534ae --message "Publicación del sitio AMIAC"` |

`scripts/copiar-fuentes.mjs` y `scripts/optimizar-imagenes.mjs` los crean los pasos 5 y 6 del bundle;
antes de esos pasos no existen.

**Grupos de `verificar.mjs`:** `html` (páginas, referencias locales, ES5 de site.js, data.js) ·
`tokens` (variables de `:root` y contraste AA) · `estados` (hover/active/focus/disabled/busy) ·
`esqueletos` · `fuentes` · `imagenes` (picture + defer) · `boletin` · `cabeceras` (netlify.toml) ·
`contenido` (importación real) · `medios` (webp) · `presupuesto` (pesos). Sale 0 = todo OK,
1 = alguna `FALLA`, 2 = uso incorrecto (nunca es un pase).

`probar-navegador.mjs` usa el Chrome instalado (`channel: "chrome"`), bloquea todo host que no sea
127.0.0.1 y falla si quedan `[data-esqueleto]`, `aria-busy="true"` fuera de botones, desborde
horizontal o errores de consola (salvo "Failed to load resource").

**Gate:** una tarea está hecha solo cuando todos los comandos de su `verify` en `tasks.json` salen 0
y los de las tareas anteriores siguen saliendo 0. Al terminar la construcción:
`npm run verificar && node --check public/assets/js/site.js && node scripts/probar-navegador.mjs --boletin`.

## Stack

HTML + CSS + JS ES5 (IIFE, sin módulos) · contenido en `window.AMIAC_DATA` · herramientas en
`scripts/*.mjs` (ESM, Node) · sharp, @fontsource y Playwright solo como devDependencies ·
Netlify (deploy manual con netlify-cli por `npx`, sin build) · npm.

## Arquitectura

**Carga de una página.** `public/<página>.html` trae contenedores vacíos con esqueletos
(`aria-busy="true"`, hijos `data-esqueleto aria-hidden="true"`) → `assets/js/data.js` (`defer`, define
`window.AMIAC_DATA`) → `assets/js/site.js` (`defer`, IIFE): `armazon()` dibuja encabezado, pie y barra
"Vista previa"; la función de `<body data-page>` (`inicio`, `academia`, `comunidad`, `eventos`,
`aviso`) llena cada contenedor con `h()` y llama `listo(caja)`, que quita esqueletos y pone
`aria-busy="false"`; `listosTodos()` corre al final como red de seguridad.

**Imágenes.** `conImagen(caja, ruta, alt)` precarga con `new Image()`; mientras carga la caja lleva
`cargando` (brillo), al cargar la imagen entra con clase `entra`, si falla quedan las iniciales.
`media(ruta)` antepone `meta.mediaBase` y, si `meta.webp === true`, cambia `img/*.jpg|jpeg|png`
por su `.webp`.

**Contenido.** amiac.org → `scripts/importar-contenido.mjs --descargar` → `data.js` + `public/img/`
+ `public/uploads/` → `scripts/optimizar-imagenes.mjs --importadas` → `.webp` hermanos + `meta.webp`.
Los videos siguen en `https://amiac.org/multimediaEventos/`.

**Boletín.** `<form name="boletin" data-netlify="true">` en `index.html`; `contacto()` envía por
`XMLHttpRequest` un POST urlencoded a `/`, pone el botón en `aria-busy="true"` y muestra
`.nota-exito` o `.nota-error` en `#boletin-msg`.

| Archivo | Lo escribe | Nunca |
|---|---|---|
| `public/assets/js/data.js` | el importador y el optimizador | a mano |
| `public/assets/js/site.js` | tú, en ES5 | `=>`, `let`/`const`, `class`, acento grave, `...`, `async` |
| `public/assets/css/styles.css` | tú; colores y medidas como tokens en `:root` | cambiar los valores de marca |
| `public/*.html` | tú | quitar `noindex`, `lang="es-MX"`, `data-page` ni los esqueletos |
| `netlify.toml` | tú | una regla `/assets/*` con `Cache-Control` (Netlify combina valores) |
| `scripts/*.mjs` | tú, ESM | dependencias nuevas sin anotar el porqué en el commit |

## Convenciones

1. Nombres en español: clases, ids, funciones, variables, mensajes de commit.
2. DOM solo con `h(tag, attrs, ...hijos)`, `vaciar()` y `listo()`; nada de `innerHTML` con datos.
3. Sin dependencias en tiempo de ejecución: nada de `<script>` de CDN ni fuentes externas.
4. Toda imagen creada por site.js lleva `decoding="async"`; las que van bajo el pliegue y viven en
   el DOM (galería, historia) `loading="lazy"`. Las precargas de `conImagen` no llevan `lazy`.
5. Movimiento solo con `--dur`/`--dur-rapida` y `--curva`, y siempre anulado por
   `@media (prefers-reduced-motion: reduce)`.
6. Commits: `paso NN (E#-T#): resumen` y etiqueta `paso-NN`.

## Tokens de diseño (`:root` en styles.css)

| Token | Valor | Uso |
|---|---|---|
| `--marino` / `--marino-2` | `#0a1e4a` / `#16306b` | marca, botón primario, paneles oscuros |
| `--azul` | `#1d4ed8` | enlaces, anillo de foco |
| `--acento` / `--acento-hover` | `#f2c230` / `#e0ad12` | dorado de marca, botón acento |
| `--texto` / `--texto-2` / `--tenue` | `#0f1b33` / `#33415f` / `#4a5672` | texto principal, secundario, notas |
| `--fondo` / `--tinte` / `--blanco` | `#f4f6fb` / `#e8eefb` / `#ffffff` | fondos y superficies |
| `--borde` / `--borde-fuerte` | `#e1e7f2` / `#8794b3` | bordes, campos |
| `--exito` / `--error` / `--aviso` | `#15803d` / `#b91c1c` / `#b45309` | mensajes (texto blanco encima) |
| `--anillo-foco` | `0 0 0 2px var(--blanco), 0 0 0 4px var(--azul)` | `:focus-visible` |
| `--sombra-1..3` | `0 1px 2px` · `0 6px 16px` · `0 12px 32px` (rgba marino) | elevación |
| `--esp-1..8` | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 px | espaciado |
| `--dur-rapida` / `--dur` / `--curva` | 150ms / 200ms / `cubic-bezier(.2, .8, .2, 1)` | transiciones |
| `--esqueleto-base` / `--esqueleto-brillo` | `#e8eefb` / `#f4f6fb` | brillo de carga |
| `--radio` | 24px | tarjetas |

Tipos: Manrope 500/700/800 (títulos) e Inter 400/500/600 (cuerpo), woff2 propios en
`public/assets/fonts/`, `font-display: swap`. Contraste AA (≥ 4.5:1) verificado por `verificar tokens`.

## Reglas por área

| Archivo | Aplica a |
|---|---|
| `.claude/rules/estilos-y-js.md` | `public/**` |
| `.claude/skills/actualizar-contenido/SKILL.md` | refrescar contenido desde amiac.org |

## Construcción en curso

El plan vive en `blueprints/amiac-terminar-sitio/` (`blueprint.md`, `tasks.json`, `epics/`). Se
reanuda con `/architect-next` desde la raíz del repo. No muevas el bundle: sus comandos corren contra
este repo.

## No negociable

1. Nunca edites `public/assets/js/data.js` a mano: solo lo escriben el importador y el optimizador.
2. No toques la cuenta ni los repos de Otium (`isacc-otium`). GitHub solo con `Isacc-Cabrera`, y al
   terminar regresa la cuenta activa de gh a `isacc-otium`.
3. Pide permiso explícito en el chat antes de `gh repo create`, `git push` y `netlify deploy`; sin un
   sí claro, no actúes.
4. No quites `noindex` (meta y cabecera) ni `meta.vistaPrevia`; eso es del lanzamiento definitivo.
5. ES5 en todo `public/`: nada de sintaxis moderna en archivos del sitio.
6. No inventes contenido de AMIAC: si el importador no converge en 3 intentos, detente y avisa.
7. No conectes el repo a Netlify para deploy continuo (instalaría devDependencies en cada build).
8. Nunca marques una tarea como hecha con un `verify` en rojo, y nunca edites un `verify` para que pase.
