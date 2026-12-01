# Epic 02: Contenido real y publicación

> Al terminar, el sitio tiene caché correcta, el contenido real de amiac.org en el repo, fotos en WebP,
> el código en un repo privado de GitHub y el sitio publicado y comprobado en
> https://amiac-rediseno.netlify.app.

| | |
|---|---|
| **Epic id** | `02-contenido-y-publicacion` |
| **Tasks** | `E2-T1` … `E2-T7` |
| **Depends on** | `01-diseno-y-rendimiento` (E2-T2 espera a E1-T6; E2-T4 espera a E1-T2, E1-T4 y E1-T7) |
| **Unlocks** | nada — es la última |
| **Parallel with** | `E2-T1` puede correr junto a cualquier tarea de la épica 01 (solo toca `netlify.toml`) |

Ningún otro archivo hace falta para completar esta épica. Todo lo de abajo se repite aquí a propósito.

---

## Stack

HTML + CSS + JavaScript ES5 (IIFE, sin módulos) · contenido en `window.AMIAC_DATA`
(`public/assets/js/data.js`) · sin base de datos · sin autenticación · herramientas en `scripts/*.mjs`
(ESM, Node) · Netlify (deploy manual con netlify-cli por `npx`, sin build).
Gestor de paquetes: `npm`. Node fijado en `.nvmrc` (24; mínimo 22.13). Las versiones de las
devDependencies (sharp, @fontsource/manrope, @fontsource/inter, playwright) están exactas en
`package.json` y en `package-lock.json`: léelas ahí, nunca las adivines.

| Tarea | Comando |
|---|---|
| Instalar | `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install` (ya lo hizo el Bootstrap) |
| Verificación estática | `node scripts/verificar.mjs <grupo...>` · todo: `node scripts/verificar.mjs todo` |
| Sintaxis de site.js | `node --check public/assets/js/site.js` |
| Servidor local | `node scripts/servir.mjs` → http://127.0.0.1:4173/ |
| Prueba en navegador | `node scripts/probar-navegador.mjs` · con boletín: `--boletin` |

`verificar.mjs` imprime `OK <grupo>` o `FALLA <grupo>: <detalle>` y sale 0 (todo bien), 1 (alguna
falla) o 2 (uso incorrecto; nunca es un pase). `probar-navegador.mjs` usa el Chrome instalado
(`channel: "chrome"`), levanta `scripts/servir.mjs` en un puerto libre de 127.0.0.1, bloquea cualquier
otro host y falla si quedan `[data-esqueleto]`, `aria-busy="true"` fuera de botones, desborde
horizontal o errores de consola distintos de "Failed to load resource". Si Chrome no estuviera
instalado: `npx playwright install chromium` y quitar `channel: "chrome"` (plan B registrado en el
blueprint; pide permiso antes de descargar).

**Gate:** cada tarea está hecha solo cuando todos los comandos de su **Verify** salen 0 y los
**Verify** de las tareas anteriores siguen saliendo 0. No hay servicios locales que levantar.

Todos los comandos corren desde la raíz del repo (`amiac-web/`), en Git Bash.

## Directory subtree

Solo lo que esta épica toca:

```
amiac-web/
  netlify.toml                  # edita (T1): cabeceras de caché
  README.md                     # edita (T4): secciones de comandos
  PLAN.md                       # edita (T7): sección Netlify
  public/
    assets/js/data.js           # lo regenera el importador (T2) y el optimizador (T3); nunca a mano
    assets/js/site.js           # edita (T3): media() con WebP
    img/**                      # NUEVO (T2): fotos importadas; .webp hermanos (T3)
    uploads/**                  # NUEVO (T2): PDF importados
  scripts/
    importar-contenido.mjs      # existe; se edita solo si sus leer*() no leen el HTML real (T2)
    optimizar-imagenes.mjs      # existe (E1-T6): se ejecuta --importadas (T3)
```

Todo lo que esté fuera de este subárbol queda fuera de alcance. Si una tarea parece pedir editar otro
archivo, detente y repórtalo.

## Data model touched here

| Entity | Fields this epic adds or reads | Notes |
|---|---|---|
| `window.AMIAC_DATA.meta` | escribe `origen` ("importador"), `actualizado`, `mediaBase` ("") vía importador; **añade `webp`** (boolean) vía optimizador | única clave nueva de todo el cambio |
| `window.AMIAC_DATA.miembros` | regenerado: `num`, `nombre`, `foto`, `semblanza` | ≥ 85 entradas |
| `window.AMIAC_DATA.eventos` | regenerado: `id`, `titulo`, `fecha`, `imagen`, `video`, `youtube`, `resenia`, `expositores`, `fotos` | ≥ 20 entradas; `video` queda absoluto a amiac.org |

## Contracts

**Consumed** — ya existe, no lo reconstruyas:

| From | Interface | Guarantee |
|---|---|---|
| `01-diseno-y-rendimiento` | `scripts/optimizar-imagenes.mjs --importadas` | escribe `.webp` hermanos y `meta.webp`; sale 0/1/2 |
| `01-diseno-y-rendimiento` | `listo(caja)`, `conImagen()` en site.js | sin cambios aquí |
| `01-diseno-y-rendimiento` | `<form name="boletin" data-netlify="true">` en index.html | Netlify lo detecta al desplegar |
| repo actual | `node scripts/importar-contenido.mjs --descargar` | escribe data.js con el encabezado "no editar a mano" |

**Produced:**

| Export | Signature | Used by |
|---|---|---|
| `public/assets/js/site.js` → `media` | `media(ruta) → string`; `.webp` para `img/*.jpg|jpeg|png` si `meta.webp === true` | el sitio en vivo |
| GitHub `Isacc-Cabrera/amiac-web` | repo privado con `main` y etiquetas `paso-*` | lista de lanzamiento |
| Netlify `amiac-rediseno` | deploy de producción con el formulario `boletin` | lista de lanzamiento |

## Conventions that bite in this area

- **ES5 en `public/`.** `site.js` usa `var` y `function` dentro de la IIFE. `verificar.mjs html` falla si
  aparece `=>`, acento grave, `let`/`const`, `class`, `...` o `async`/`await`.
- **Nombres en español** (clases, ids, funciones, mensajes de commit). Commits: `paso NN (E#-T#): resumen`.
- **`data.js` no se edita a mano.** Solo lo escriben `scripts/importar-contenido.mjs` y
  `scripts/optimizar-imagenes.mjs --importadas`.
- **DOM con `h()`, `vaciar()` y `listo()`**; nada de `innerHTML` con datos.
- **Selectores de atributo con comillas dobles** (`.btn[aria-busy="true"]`): `verificar.mjs` los busca así.
- **Tokens, no hex sueltos.** Los valores de marca de `:root` no cambian.
- **Contraste:** mensajes en texto blanco sobre `--exito`/`--error`; texto verde sobre `--tinte` no pasa AA (4.31:1).
- **No negociable:** no tocar la cuenta ni los repos de Otium (`isacc-otium`); pedir permiso explícito
  antes de `gh repo create`, `git push` y `netlify deploy`; no quitar `noindex` ni `meta.vistaPrevia`.

Reglas completas del proyecto: `CLAUDE.md`. Reglas del área: `.claude/rules/estilos-y-js.md`. Ambos
están en la raíz del repo: el Bootstrap los copió desde `workspace/` del bundle antes de la primera tarea.

- **Dos puntos de aprobación (E2-T5 y E2-T6).** Pregunta en el chat con el texto exacto de la tarea y
  espera un sí; sin un sí no ejecutes `gh auth switch`, `gh repo create`, `git push` ni `netlify deploy`.
- **El importador necesita red** hacia amiac.org; máximo 3 intentos y luego detente y avisa.

---

## Tasks

En el mismo orden que `tasks.json`. Ese orden es el orden de construcción: trabaja de arriba abajo
y no reordenes por prioridad ni por lo que parezca rápido.

### `E2-T1` — Definir cabeceras de caché en netlify.toml

**Depends on:** nada (solo el Bootstrap) · **Priority:** p1 — metadato para recortes de alcance, no un orden de ejecución · **Paso del blueprint:** 8

netlify.toml conserva publish, noindex y las cabeceras de seguridad, y declara caché inmutable para fuentes e imágenes y de una hora para CSS y JS.

Reemplaza `netlify.toml` completo por este contenido. Conserva `publish = "public"`, el bloque `/*`
(noindex y cabeceras de seguridad) y sus comentarios; agrega las reglas de caché. La regla amplia
`/assets/*` desaparece a propósito: Netlify combina los valores de todas las reglas que coinciden con
una ruta, así que `/assets/fonts/x.woff2` recibiría dos `Cache-Control` a la vez.

```toml
# Sitio estático: no hay paso de build. Netlify publica la carpeta public/ tal cual.
# El deploy se hace con `netlify deploy --no-build --dir public` (no hay repositorio conectado).
[build]
  publish = "public"

# Vista previa: evita que los buscadores indexen este sitio mientras amiac.org siga siendo el oficial.
# Al publicar en el dominio definitivo, quitar X-Robots-Tag de este bloque y el <meta name="robots"> de cada página.
[[headers]]
  for = "/*"
  [headers.values]
    X-Robots-Tag = "noindex"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"

# Caché. Netlify combina los valores de TODAS las reglas que coinciden con una ruta, por eso no hay
# una regla amplia "/assets/*": cada carpeta declara su propio Cache-Control una sola vez.
# Fuentes e imágenes no cambian de contenido sin cambiar de nombre: un año e immutable.
[[headers]]
  for = "/assets/fonts/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

[[headers]]
  for = "/assets/img/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

[[headers]]
  for = "/img/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

# CSS y JS conservan su nombre entre versiones: una hora y revalidar.
[[headers]]
  for = "/assets/css/*"
  [headers.values]
    Cache-Control = "public, max-age=3600, must-revalidate"

[[headers]]
  for = "/assets/js/*"
  [headers.values]
    Cache-Control = "public, max-age=3600, must-revalidate"
```

No hay `[build] command`: el deploy es con `--no-build` (paso 13). Estas cabeceras se comprueban en
vivo en los pasos 13 y 14, en cuanto existe un deploy.

**Files**

- `netlify.toml`

**Acceptance**

Copiado tal cual del arreglo `acceptance` de esta tarea en `tasks.json`. Cada uno lo decide un comando de abajo, en esta máquina, durante la construcción.

1. **WHEN** `node scripts/verificar.mjs cabeceras` corre **THE SYSTEM SHALL** encontrar `publish = "public"` y el bloque `/*` con `X-Robots-Tag = "noindex"`, `X-Content-Type-Options = "nosniff"` y `Referrer-Policy = "strict-origin-when-cross-origin"`.
2. **WHEN** `node scripts/verificar.mjs cabeceras` revisa la caché **THE SYSTEM SHALL** encontrar `Cache-Control = "public, max-age=31536000, immutable"` en `/assets/fonts/*`, `/assets/img/*` y `/img/*`, y `Cache-Control = "public, max-age=3600, must-revalidate"` en `/assets/css/*` y `/assets/js/*`.
3. **WHEN** `node scripts/verificar.mjs cabeceras` busca reglas amplias **THE SYSTEM SHALL** no encontrar ningún bloque `/assets/*` con `Cache-Control`, porque Netlify combina los valores de todas las reglas que coinciden.

**Verify** — cada comando, en orden, desde la raíz del repo. Cada uno sale 0 cuando la tarea está bien; la tarea está hecha cuando el último sale 0.

```bash
node scripts/verificar.mjs cabeceras   # expect: OK cabeceras; exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 08 (E2-T1): cabeceras de caché" && git tag -f paso-08
# rollback si el paso 9 sale mal: git reset --hard paso-08
```

Córrelo después de que el último comando de **Verify** salga 0 y antes de empezar la siguiente tarea. La etiqueta es el valor `checkpoint` de `tasks.json` (`paso-08`), tal cual.

### `E2-T2` — Importar el contenido real de amiac.org

**Depends on:** `E1-T6` · **Priority:** p0 — metadato para recortes de alcance, no un orden de ejecución · **Paso del blueprint:** 9

data.js tiene el contenido real de amiac.org y todas las fotos y PDF viven en `public/`, sin depender de amiac.org salvo los videos.

Trae el contenido real de amiac.org. Necesita red hacia `https://amiac.org`.

1. Corre `node scripts/importar-contenido.mjs --descargar`. Debe imprimir "con error: 0" y un conteo
   de académicos y eventos. Escribe `public/assets/js/data.js` (con `meta.origen = "importador"` y,
   si no hubo descargas fallidas, `meta.mediaBase = ""`) y copia fotos y PDF a `public/img/` y
   `public/uploads/`. Los videos se quedan en `https://amiac.org/multimediaEventos/`.
2. Corre `node scripts/verificar.mjs contenido`.
3. Si sale vacío, si faltan académicos o eventos, o si hay descargas fallidas: descarga la página real
   que falló (`curl -s https://amiac.org/academicos-miembros.php`, `curl -s https://amiac.org/eventos.php`,
   `curl -s https://amiac.org/consejo-asesor.html`) y ajusta solo la función `leer*()` que corresponde en
   `scripts/importar-contenido.mjs` (los datos viven en atributos `data-*` de los botones
   "Ver más"/"Abrir"). Vuelve a correr el paso 1: las descargas ya hechas se saltan.
4. **Límite: 3 intentos.** Si tras el tercero `verificar.mjs contenido` sigue fallando, detén la
   construcción, deja la tarea en `in_progress` y explica al usuario en el chat qué página no se pudo
   leer y por qué. No inventes ni completes datos a mano, y nunca edites `data.js` directamente.
5. Si `presupuesto` reporta `data.js` por encima de 300 KB, detente y avísalo: es contenido real y el
   límite lo decide el usuario.

**Files**

- `public/assets/js/data.js`
- `public/img/**`
- `public/uploads/**`
- `scripts/importar-contenido.mjs`

**Acceptance**

Copiado tal cual del arreglo `acceptance` de esta tarea en `tasks.json`. Cada uno lo decide un comando de abajo, en esta máquina, durante la construcción.

1. **WHEN** `node scripts/verificar.mjs contenido` corre después de `node scripts/importar-contenido.mjs --descargar` **THE SYSTEM SHALL** salir 0: `meta.origen` es "importador", hay al menos 85 académicos en `miembros` y al menos 20 `eventos`, y `meta.mediaBase` es "".
2. **WHEN** `node scripts/verificar.mjs contenido` revisa los medios **THE SYSTEM SHALL** encontrar bajo `public/` cada ruta relativa de foto, cartel, galería y documento de data.js y cada `data-media` de las páginas.
3. **WHEN** `node scripts/verificar.mjs html presupuesto` corre **THE SYSTEM SHALL** salir 0 (data.js conserva su encabezado "no editar a mano" y pesa ≤ 300 KB).
4. **WHEN** `node scripts/probar-navegador.mjs` corre con toda petición fuera de 127.0.0.1 bloqueada **THE SYSTEM SHALL** salir 0.

**Verify** — cada comando, en orden, desde la raíz del repo. Cada uno sale 0 cuando la tarea está bien; la tarea está hecha cuando el último sale 0.

```bash
node scripts/verificar.mjs html contenido presupuesto   # expect: tres líneas OK; exit 0
node scripts/probar-navegador.mjs                       # expect: ninguna FALLA; exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 09 (E2-T2): contenido importado de amiac.org" && git tag -f paso-09
# rollback si el paso 10 sale mal: git reset --hard paso-09
```

Córrelo después de que el último comando de **Verify** salga 0 y antes de empezar la siguiente tarea. La etiqueta es el valor `checkpoint` de `tasks.json` (`paso-09`), tal cual.

### `E2-T3` — Servir los medios importados en WebP

**Depends on:** `E2-T2` · **Priority:** p1 — metadato para recortes de alcance, no un orden de ejecución · **Paso del blueprint:** 10

Cada foto importada tiene su `.webp` y `media()` lo pide cuando `meta.webp` es `true`.

Convierte a WebP las imágenes importadas y haz que el sitio las pida.

1. Corre `node scripts/optimizar-imagenes.mjs --importadas`. Crea un `.webp` hermano (máx. 800 px de
   ancho, calidad 78) de cada `.jpg`/`.jpeg`/`.png` bajo `public/img/` y, solo si todas salieron
   bien, escribe `meta.webp = true` en `data.js` (reescribe esa clave conservando el encabezado
   "no editar a mano"). Las fuentes originales se quedan en disco como respaldo.
2. En `public/assets/js/site.js` (ES5), reemplaza la función `media(ruta)` completa por:

```js
  function media(ruta) {
    if (!ruta) return "";
    if (/^https?:/i.test(ruta)) return ruta;
    if (meta.webp === true && /^img\//.test(ruta) && /\.(jpe?g|png)$/i.test(ruta)) ruta = ruta.replace(/\.(jpe?g|png)$/i, ".webp");
    return (meta.mediaBase || "") + ruta.split("/").map(encodeURIComponent).join("/");
  }
```

   Los PDF (`uploads/…`), los videos (absolutos a amiac.org) y las imágenes de `assets/img/` no cambian.
3. Si `presupuesto` reporta algún `.webp` bajo `public/img/` por encima de 150 KB, detente y avísalo:
   no cambies el ancho ni la calidad fijados sin decisión del usuario.

**Files**

- `public/img/**/*.webp`
- `public/assets/js/data.js`
- `public/assets/js/site.js`

**Acceptance**

Copiado tal cual del arreglo `acceptance` de esta tarea en `tasks.json`. Cada uno lo decide un comando de abajo, en esta máquina, durante la construcción.

1. **WHEN** `node scripts/optimizar-imagenes.mjs --importadas` corre **THE SYSTEM SHALL** dejar un `.webp` hermano (máx. 800 px de ancho, calidad 78) de cada .jpg/.jpeg/.png bajo `public/img/`, escribir `meta.webp = true` en data.js y salir 0.
2. **WHEN** `node scripts/verificar.mjs medios` corre **THE SYSTEM SHALL** salir 0: `meta.webp` es `true` y cada .jpg/.jpeg/.png bajo `public/img/` tiene su `.webp`.
3. **WHEN** `node scripts/verificar.mjs presupuesto` corre **THE SYSTEM SHALL** salir 0 con cada `.webp` bajo `public/img/` ≤ 150 KB.
4. **WHEN** `node scripts/probar-navegador.mjs` carga las páginas con `meta.webp` en `true` **THE SYSTEM SHALL** encontrar que toda `<img>` cuya ruta empieza por `img/` termina en `.webp`, y salir 0.
5. **WHEN** `node --check public/assets/js/site.js` y `node scripts/verificar.mjs html` corren **THE SYSTEM SHALL** salir 0.

**Verify** — cada comando, en orden, desde la raíz del repo. Cada uno sale 0 cuando la tarea está bien; la tarea está hecha cuando el último sale 0.

```bash
node scripts/optimizar-imagenes.mjs --importadas     # expect: "con error: 0"; exit 0 (re-ejecutable: los .webp vigentes se saltan)
node scripts/verificar.mjs html medios presupuesto   # expect: tres líneas OK; exit 0
node --check public/assets/js/site.js                # expect: sin salida; exit 0
node scripts/probar-navegador.mjs                    # expect: ninguna FALLA; exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 10 (E2-T3): medios importados en WebP" && git tag -f paso-10
# rollback si el paso 11 sale mal: git reset --hard paso-10
```

Córrelo después de que el último comando de **Verify** salga 0 y antes de empezar la siguiente tarea. La etiqueta es el valor `checkpoint` de `tasks.json` (`paso-10`), tal cual.

### `E2-T4` — Revisión integral y README

**Depends on:** `E1-T2`, `E1-T4`, `E1-T7`, `E2-T1`, `E2-T3` · **Priority:** p0 — metadato para recortes de alcance, no un orden de ejecución · **Paso del blueprint:** 11

Todo el sitio pasa la verificación completa y la prueba en navegador con boletín, pesa menos de 100 MB y el README documenta los comandos nuevos.

Revisión integral antes de publicar, y documentación de los comandos nuevos.

1. En `README.md`, reemplaza la sección `## Ver en local` y la sección `## Actualizar contenido`
   completas por este texto:

```markdown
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

Con sesión de Netlify (`npx --yes netlify-cli@27.22.0 login`):

```
npx --yes netlify-cli@27.22.0 deploy --prod --no-build --dir public --site ff6ef1e8-1a63-49e1-99bd-94099e3534ae --message "Actualización del sitio"
```
```

2. Corre todos los comandos de **Verify**. Si alguno falla, el error dice qué archivo y qué grupo:
   corrígelo en el archivo que lo causa, usando como referencia el paso que lo creó (tokens → paso 1,
   estados → 2, esqueletos → 3 y 4, fuentes → 5, imagenes → 6, boletin → 7, cabeceras → 8,
   contenido → 9, medios → 10). No edites `scripts/verificar.mjs` ni `scripts/probar-navegador.mjs`
   para que pasen.

**Files**

- `README.md`

**Acceptance**

Copiado tal cual del arreglo `acceptance` de esta tarea en `tasks.json`. Cada uno lo decide un comando de abajo, en esta máquina, durante la construcción.

1. **WHEN** `node scripts/verificar.mjs todo` corre **THE SYSTEM SHALL** imprimir `OK` para html, tokens, estados, esqueletos, fuentes, imagenes, boletin, cabeceras, contenido, medios y presupuesto, y salir 0.
2. **WHEN** `node scripts/probar-navegador.mjs --boletin` corre **THE SYSTEM SHALL** salir 0.
3. **WHEN** `du -sk public` corre **THE SYSTEM SHALL** reportar menos de 130000 KB.
4. **WHEN** `grep` busca `npm run verificar`, `npm run probar` y `optimizar-imagenes.mjs --importadas` en README.md **THE SYSTEM SHALL** encontrar los tres.
5. **WHEN** `node --check public/assets/js/site.js` corre **THE SYSTEM SHALL** salir 0.

**Verify** — cada comando, en orden, desde la raíz del repo. Cada uno sale 0 cuando la tarea está bien; la tarea está hecha cuando el último sale 0.

```bash
node scripts/verificar.mjs todo                           # expect: una línea OK por grupo, ninguna FALLA; exit 0
node --check public/assets/js/site.js                     # expect: sin salida; exit 0
node scripts/probar-navegador.mjs --boletin               # expect: ninguna FALLA; exit 0
du -sk public | awk '$1 < 130000 {ok=1} END {exit !ok}'   # expect: exit 0 si public/ pesa menos de ~130 MB
grep -q 'npm run verificar' README.md                     # expect: exit 0
grep -q 'npm run probar' README.md                        # expect: exit 0
grep -q 'optimizar-imagenes.mjs --importadas' README.md   # expect: exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 11 (E2-T4): revisión integral y README" && git tag -f paso-11
# rollback si el paso 12 sale mal: git reset --hard paso-11
```

Córrelo después de que el último comando de **Verify** salga 0 y antes de empezar la siguiente tarea. La etiqueta es el valor `checkpoint` de `tasks.json` (`paso-11`), tal cual.

### `E2-T5` — Crear el repo privado en GitHub (con aprobación)

**Depends on:** `E2-T4` · **Priority:** p0 — metadato para recortes de alcance, no un orden de ejecución · **Paso del blueprint:** 12

El código y las etiquetas paso-00 a paso-11 están en el repo privado `Isacc-Cabrera/amiac-web`, y la cuenta activa de gh vuelve a ser `isacc-otium`.

**Punto de aprobación.** Esta tarea sube el código a GitHub. Antes de ejecutar cualquier comando que
cambie una cuenta o un repositorio remoto:

1. Escribe en el chat, textualmente: "Voy a crear el repositorio privado `Isacc-Cabrera/amiac-web`
   con la cuenta de GitHub `Isacc-Cabrera`, subir `main` y las etiquetas `paso-00` a `paso-11`, y
   después regresar la cuenta activa de gh a `isacc-otium`. ¿Procedo?" y **espera un sí explícito**.
   Sin un sí, detente y deja la tarea en `in_progress`. Nunca uses la cuenta `isacc-otium` para esto.
2. Con el sí, en este orden:

```bash
gh auth switch -h github.com -u Isacc-Cabrera
gh repo create Isacc-Cabrera/amiac-web --private --source=. --remote=origin --push
git push origin --tags
```

3. Corre los comandos de **Verify** con la cuenta `Isacc-Cabrera` todavía activa (el repo es privado:
   la cuenta de Otium no lo ve). El regreso a `isacc-otium` está en el **Checkpoint**.

Si `gh repo create` responde que el repo ya existe (una corrida anterior lo creó), no lo borres:
`git remote get-url origin` debe apuntar a `Isacc-Cabrera/amiac-web` (si no existe el remoto,
`git remote add origin https://github.com/Isacc-Cabrera/amiac-web.git`) y sube con
`git push -u origin main` y `git push origin --tags`, con el mismo permiso ya concedido.
Si cualquier comando falla, ejecuta `gh auth switch -h github.com -u isacc-otium` antes de detenerte.

**Files**

- ninguno: la tarea actúa sobre GitHub/Netlify y su commit de Checkpoint es vacío (`--allow-empty`)

**Acceptance**

Copiado tal cual del arreglo `acceptance` de esta tarea en `tasks.json`. Cada uno lo decide un comando de abajo, en esta máquina, durante la construcción.

1. **WHEN** `gh repo view Isacc-Cabrera/amiac-web --json visibility -q .visibility` corre con la cuenta `Isacc-Cabrera` activa **THE SYSTEM SHALL** imprimir `PRIVATE`.
2. **WHEN** `git ls-remote origin refs/heads/main` corre **THE SYSTEM SHALL** devolver el mismo hash que `git rev-parse main`.
3. **WHEN** `git ls-remote --tags origin paso-11` corre **THE SYSTEM SHALL** devolver una línea (las etiquetas paso-00 a paso-11 están en GitHub).
4. **WHEN** `git remote get-url origin` corre **THE SYSTEM SHALL** imprimir una URL que contiene `Isacc-Cabrera/amiac-web`.
5. **WHEN** el bloque Checkpoint termina **THE SYSTEM SHALL** dejar `isacc-otium` como cuenta activa de gh, comprobado con `gh auth status --active -h github.com`.

**Verify** — cada comando, en orden, desde la raíz del repo. Cada uno sale 0 cuando la tarea está bien; la tarea está hecha cuando el último sale 0.

```bash
test "$(gh repo view Isacc-Cabrera/amiac-web --json visibility -q .visibility)" = PRIVATE   # expect: exit 0
test "$(git ls-remote origin refs/heads/main | cut -f1)" = "$(git rev-parse main)"   # expect: exit 0
test -n "$(git ls-remote --tags origin paso-11)"                         # expect: exit 0
git remote get-url origin | grep -q 'Isacc-Cabrera/amiac-web'            # expect: exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q --allow-empty -m "paso 12 (E2-T5): repositorio privado en GitHub" && git tag -f paso-12
gh auth switch -h github.com -u isacc-otium   # expect: regresa la cuenta activa (pide permiso: está en ask)
gh auth status --active -h github.com | grep -q 'account isacc-otium'   # expect: exit 0
# rollback si el paso 13 sale mal: git reset --hard paso-12
```

Córrelo después de que el último comando de **Verify** salga 0 y antes de empezar la siguiente tarea. La etiqueta es el valor `checkpoint` de `tasks.json` (`paso-12`), tal cual.

### `E2-T6` — Publicar en Netlify (con aprobación)

**Depends on:** `E2-T4` · **Priority:** p0 — metadato para recortes de alcance, no un orden de ejecución · **Paso del blueprint:** 13

`public/` está publicado en producción en https://amiac-rediseno.netlify.app con las cabeceras de netlify.toml activas.

**Punto de aprobación.** Esta tarea publica el sitio en el proyecto de Netlify que ya existe
(`amiac-rediseno`, id `ff6ef1e8-1a63-49e1-99bd-94099e3534ae`, equipo `cabrera-angel-isacc`).

1. Comprueba la sesión: `npx --yes netlify-cli@27.22.0 status`. Si no hay usuario con sesión, pide al
   usuario en el chat que ejecute él mismo `npx --yes netlify-cli@27.22.0 login` (es interactivo y abre
   el navegador) y espera a que confirme. No intentes iniciar sesión tú.
2. Pide al usuario que active **Form detection** en Netlify → proyecto `amiac-rediseno` → Forms
   (https://app.netlify.com/projects/amiac-rediseno) y que confirme en el chat. Sin eso, el formulario
   `boletin` no se registra.
3. Escribe en el chat: "Voy a publicar `public/` en producción en https://amiac-rediseno.netlify.app
   con `netlify deploy --prod --no-build`. ¿Procedo?" y **espera un sí explícito**. Sin un sí, detente.
4. Con el sí:

```bash
npx --yes netlify-cli@27.22.0 deploy --prod --no-build --dir public --site ff6ef1e8-1a63-49e1-99bd-94099e3534ae --message "AMIAC: sitio terminado (paso 13)"
```

Este es el primer momento en que el `netlify.toml` del paso 8 y el sitio publicado existen a la vez,
así que el **Verify** de esta tarea ya comprueba las cabeceras en vivo. No conectes el repo de GitHub al
proyecto de Netlify (queda en la lista de lanzamiento, §12).

**Files**

- ninguno: la tarea actúa sobre GitHub/Netlify y su commit de Checkpoint es vacío (`--allow-empty`)

**Acceptance**

Copiado tal cual del arreglo `acceptance` de esta tarea en `tasks.json`. Cada uno lo decide un comando de abajo, en esta máquina, durante la construcción.

1. **WHEN** `curl` pide https://amiac-rediseno.netlify.app/ **THE SYSTEM SHALL** responder 200.
2. **WHEN** `curl -sI` pide https://amiac-rediseno.netlify.app/ **THE SYSTEM SHALL** incluir la cabecera `x-robots-tag: noindex`.
3. **WHEN** `curl` pide https://amiac-rediseno.netlify.app/assets/fonts/inter-latin-400-normal.woff2 **THE SYSTEM SHALL** responder 200 con un `cache-control` que contiene `max-age=31536000, immutable` y no contiene `3600`.

**Verify** — cada comando, en orden, desde la raíz del repo. Cada uno sale 0 cuando la tarea está bien; la tarea está hecha cuando el último sale 0.

```bash
test "$(curl -s -o /dev/null -w '%{http_code}' https://amiac-rediseno.netlify.app/)" = 200   # expect: exit 0
curl -sI https://amiac-rediseno.netlify.app/ | tr -d '\r' | grep -qi '^x-robots-tag: noindex'   # expect: exit 0
test "$(curl -s -o /dev/null -w '%{http_code}' https://amiac-rediseno.netlify.app/assets/fonts/inter-latin-400-normal.woff2)" = 200   # expect: exit 0
curl -sI https://amiac-rediseno.netlify.app/assets/fonts/inter-latin-400-normal.woff2 | tr -d '\r' | grep -i '^cache-control:' | grep -Eq 'max-age=31536000, ?immutable'   # expect: exit 0
curl -sI https://amiac-rediseno.netlify.app/assets/fonts/inter-latin-400-normal.woff2 | tr -d '\r' | grep -i '^cache-control:' | grep -Ec 'max-age=3600([^0-9]|$)' | grep -qx 0   # expect: exit 0: ninguna regla de 3600 se combinó con la de fuentes
```

**Checkpoint**

```bash
git add -A && git commit -q --allow-empty -m "paso 13 (E2-T6): deploy en Netlify" && git tag -f paso-13
# rollback si el paso 14 sale mal: git reset --hard paso-13
```

Córrelo después de que el último comando de **Verify** salga 0 y antes de empezar la siguiente tarea. La etiqueta es el valor `checkpoint` de `tasks.json` (`paso-13`), tal cual.

### `E2-T7` — Verificar el sitio en vivo y registrar la publicación

**Depends on:** `E2-T6` · **Priority:** p0 — metadato para recortes de alcance, no un orden de ejecución · **Paso del blueprint:** 14

Las 5 páginas, el formulario registrado y las cabeceras están comprobados en producción y PLAN.md lo deja escrito.

Comprueba en vivo lo que el paso 13 publicó y deja constancia en `PLAN.md`.

1. Primero haz el punto 2 (reemplazar `## Netlify` en `PLAN.md`); al terminar, corre los comandos de **Verify** (el último comprueba ese texto).
2. En `PLAN.md`, reemplaza la sección `## Netlify` completa (desde su encabezado hasta el final del
   archivo) por este texto exacto:

```markdown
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
```

No envíes un formulario de prueba al sitio en vivo: crearía una suscripción real en Netlify. Esa prueba
es manual y está en §20.1.

**Files**

- `PLAN.md`

**Acceptance**

Copiado tal cual del arreglo `acceptance` de esta tarea en `tasks.json`. Cada uno lo decide un comando de abajo, en esta máquina, durante la construcción.

1. **WHEN** `curl` pide `/`, `/academia.html`, `/comunidad.html`, `/eventos.html` y `/aviso-privacidad.html` en https://amiac-rediseno.netlify.app **THE SYSTEM SHALL** responder 200 a cada una.
2. **WHEN** `curl -s` descarga https://amiac-rediseno.netlify.app/ **THE SYSTEM SHALL** devolver HTML que contiene `form-name`.
3. **WHEN** `npx --yes netlify-cli@27.22.0 api listSiteForms --data '{"site_id":"ff6ef1e8-1a63-49e1-99bd-94099e3534ae"}'` corre **THE SYSTEM SHALL** imprimir JSON que contiene `"boletin"`.
4. **WHEN** `curl -sI` pide https://amiac-rediseno.netlify.app/assets/css/styles.css **THE SYSTEM SHALL** incluir un `cache-control` con `max-age=3600, must-revalidate`.
5. **WHEN** `grep -qF '(paso 14 del' PLAN.md` corre **THE SYSTEM SHALL** salir 0: PLAN.md registra la publicación, el formulario y lo pendiente para el lanzamiento.

**Verify** — cada comando, en orden, desde la raíz del repo. Cada uno sale 0 cuando la tarea está bien; la tarea está hecha cuando el último sale 0.

```bash
test "$(curl -s -o /dev/null -w '%{http_code}' https://amiac-rediseno.netlify.app/)" = 200   # expect: exit 0
test "$(curl -s -o /dev/null -w '%{http_code}' https://amiac-rediseno.netlify.app/academia.html)" = 200   # expect: exit 0
test "$(curl -s -o /dev/null -w '%{http_code}' https://amiac-rediseno.netlify.app/comunidad.html)" = 200   # expect: exit 0
test "$(curl -s -o /dev/null -w '%{http_code}' https://amiac-rediseno.netlify.app/eventos.html)" = 200   # expect: exit 0
test "$(curl -s -o /dev/null -w '%{http_code}' https://amiac-rediseno.netlify.app/aviso-privacidad.html)" = 200   # expect: exit 0
curl -s https://amiac-rediseno.netlify.app/ | grep -q 'form-name'        # expect: exit 0
npx --yes netlify-cli@27.22.0 api listSiteForms --data '{"site_id":"ff6ef1e8-1a63-49e1-99bd-94099e3534ae"}' | grep -q '"boletin"'   # expect: exit 0
curl -sI https://amiac-rediseno.netlify.app/assets/css/styles.css | tr -d '\r' | grep -i '^cache-control:' | grep -Eq 'max-age=3600, ?must-revalidate'   # expect: exit 0
grep -qF '(paso 14 del' PLAN.md                                          # expect: exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 14 (E2-T7): verificación en vivo" && git tag -f paso-14
# rollback si el paso 15 sale mal: git reset --hard paso-14
```

Córrelo después de que el último comando de **Verify** salga 0 y antes de empezar la siguiente tarea. La etiqueta es el valor `checkpoint` de `tasks.json` (`paso-14`), tal cual.

---

## Epic acceptance

La épica está terminada cuando todas sus tareas están `done` **y**:

1. **WHEN** `node scripts/verificar.mjs todo` corre **THE SYSTEM SHALL** imprimir una línea OK por grupo y salir 0.
2. **WHEN** `curl` pide https://amiac-rediseno.netlify.app/ **THE SYSTEM SHALL** responder 200 con la cabecera `x-robots-tag: noindex`.

```bash
node scripts/verificar.mjs todo
node scripts/probar-navegador.mjs --boletin
test "$(curl -s -o /dev/null -w '%{http_code}' https://amiac-rediseno.netlify.app/)" = 200
curl -sI https://amiac-rediseno.netlify.app/ | tr -d '\r' | grep -qi '^x-robots-tag: noindex'
```

## Pitfalls

- **`data-netlify="true"` en el HTML publicado.** Con Form detection activa, Netlify procesa el
  formulario y puede quitar ese atributo del HTML servido; por eso la verificación en vivo busca
  `form-name` y confirma el registro con `listSiteForms`, no con `data-netlify`.
- **Cuenta de gh equivocada.** La cuenta activa por defecto es `isacc-otium`. Cambia a `Isacc-Cabrera`
  solo dentro de E2-T5 y regrésala en su Checkpoint; si algo falla, regrésala antes de detenerte.
- **El repo es privado.** `gh repo view` y `git ls-remote` solo funcionan con `Isacc-Cabrera` activa:
  por eso el **Verify** de E2-T5 corre antes de regresar la cuenta.
- **Importar después de activar WebP.** Si se vuelve a importar después de E2-T3, corre otra vez
  `optimizar-imagenes.mjs --importadas` (la skill `actualizar-contenido` lo documenta).
- **Conectar el repo a Netlify.** Fuera de alcance: con `package.json` en la raíz, Netlify instalaría
  sharp y playwright en cada build.

## Before moving on

- [ ] Todas las tareas de esta épica están `done` en `tasks.json`; ninguna en `in_progress`.
- [ ] Todos los comandos de **Verify** de cada tarea pasaron, no solo el primero.
- [ ] Ningún comando de **Verify** se editó ni se saltó.
- [ ] **Cada tarea tiene su etiqueta de checkpoint** (`paso-08` … `paso-14`); `git tag -l 'paso-*'` las lista.
- [ ] El gate de la épica pasa desde la raíz del repo.
- [ ] Cada contrato "Produced" existe.
- [ ] Ningún archivo fuera del subárbol cambió.
- [ ] Este proyecto no tiene variables de entorno: no hay `.env.example` que actualizar.
- [ ] La cuenta activa de gh es `isacc-otium` (`gh auth status --active -h github.com`).
- [ ] Un commit por tarea, con el prefijo `paso NN (E2-T#)`, seguido de su etiqueta.
