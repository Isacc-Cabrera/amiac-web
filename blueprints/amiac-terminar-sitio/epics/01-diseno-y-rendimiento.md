# Epic 01: Diseño, estados, esqueletos y rendimiento

> Al terminar, el sitio tiene tokens de diseño con contraste AA, estados de interacción completos,
> esqueletos de carga sin saltos, fuentes propias, imágenes AVIF/WebP, scripts diferidos y el boletín
> conectado a Netlify Forms, todo verificado por script y en el Chrome del sistema.

| | |
|---|---|
| **Epic id** | `01-diseno-y-rendimiento` |
| **Tasks** | `E1-T1` … `E1-T7` |
| **Depends on** | nada — empieza aquí (después del Bootstrap de §10 del blueprint) |
| **Unlocks** | `02-contenido-y-publicacion` (E2-T2 espera a E1-T6; E2-T4 espera a E1-T2, E1-T4 y E1-T7) |
| **Parallel with** | `E2-T1` (solo toca `netlify.toml`) |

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
  public/
    index.html                  # edita: esqueletos (T4), fuentes (T5), picture + defer (T6), formulario (T7)
    academia.html               # edita: esqueletos, fuentes, defer
    comunidad.html              # edita: esqueletos, fuentes, defer
    eventos.html                # edita: esqueletos, fuentes, picture + defer
    aviso-privacidad.html       # edita: esqueletos (reemplazan el respaldo estático), fuentes, defer
    assets/
      css/styles.css            # edita: :root (T1), estados (T2), esqueletos (T4), @font-face (T5), picture (T6), notas (T7)
      js/site.js                # edita: listo(), conImagen(), aviso() (T3); contacto() (T7)
      js/data.js                # solo lectura en esta épica
      fonts/*.woff2             # NUEVO (T5): seis archivos copiados de @fontsource
      img/mapa*.avif|webp       # NUEVO (T6): variantes de mapa.jpg
      img/emblema*.avif|webp    # NUEVO (T6): variantes de emblema.png
  scripts/
    copiar-fuentes.mjs          # NUEVO (T5)
    optimizar-imagenes.mjs      # NUEVO (T6), modos --estaticas y --importadas
    verificar.mjs               # existe (Bootstrap): solo se ejecuta
    servir.mjs                  # existe (Bootstrap): solo se ejecuta
    probar-navegador.mjs        # existe (Bootstrap): solo se ejecuta
```

Todo lo que esté fuera de este subárbol queda fuera de alcance. Si una tarea parece pedir editar otro
archivo, detente y repórtalo: el límite de la épica está mal.

## Data model touched here

| Entity | Fields this epic adds or reads | Notes |
|---|---|---|
| `window.AMIAC_DATA.meta` | lee `contacto.email`, `redes`, `mediaBase`, `vistaPrevia` | no se escribe nada en esta épica |
| `window.AMIAC_DATA` (resto) | lee `eventos`, `miembros`, `consejos`, `presidencias`, `documentos`, `avisoPrivacidad` | estructura sin cambios |

## Contracts

**Consumed** — ya existe, no lo reconstruyas:

| From | Interface | Guarantee |
|---|---|---|
| Bootstrap (§10) | `scripts/verificar.mjs`, `servir.mjs`, `probar-navegador.mjs` | contenido fijado en el blueprint §19.6; no se editan |
| repo actual | `h(tag, attrs, ...hijos)`, `vaciar(el)`, `media(ruta)` en site.js | `vaciar` devuelve el mismo elemento |

**Produced** — la épica 02 depende de estas firmas exactas:

| Export | Signature | Used by |
|---|---|---|
| `public/assets/js/site.js` → `listo` | `listo(caja) → caja` (quita `[data-esqueleto]`, pone `aria-busy="false"`) | E2-T3 (sin cambios) |
| `public/assets/js/site.js` → `media` | `media(ruta) → string` | E2-T3 la reemplaza con la versión WebP |
| `scripts/optimizar-imagenes.mjs` | `--estaticas` / `--importadas`, sale 0/1/2 | E2-T3 corre `--importadas` |
| `public/index.html` → `<form name="boletin">` | Netlify Forms, `form-name=boletin` | E2-T6, E2-T7 (detección en vivo) |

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

---

## Tasks

En el mismo orden que `tasks.json`. Ese orden es el orden de construcción: trabaja de arriba abajo
y no reordenes por prioridad ni por lo que parezca rápido.

### `E1-T1` — Añadir tokens de diseño en :root

**Depends on:** nada (solo el Bootstrap) · **Priority:** p1 — metadato para recortes de alcance, no un orden de ejecución · **Paso del blueprint:** 1

`:root` conserva la marca y gana los tokens de estado, foco, elevación, espacio, movimiento y esqueleto, con contraste AA comprobado por script.

Edita solo `public/assets/css/styles.css`.

1. Reemplaza el bloque `:root { … }` completo (líneas 2-19 del archivo actual) por este, que conserva los
   16 tokens originales con sus valores exactos y añade los nuevos:

```css
:root {
  --marino: #0a1e4a;
  --marino-2: #16306b;
  --azul: #1d4ed8;
  --tinte: #e8eefb;
  --fondo: #f4f6fb;
  --blanco: #ffffff;
  --borde: #e1e7f2;
  --borde-fuerte: #8794b3;
  --texto: #0f1b33;
  --texto-2: #33415f;
  --tenue: #4a5672;
  --claro: #c9d4ee;
  --acento: #f2c230;
  --radio: 24px;
  --titulos: "Manrope", system-ui, sans-serif;
  --cuerpo: "Inter", system-ui, sans-serif;
  /* Añadidos en el paso 1: estados, foco, elevación, espacio, movimiento y esqueletos */
  --acento-hover: #e0ad12;
  --exito: #15803d;
  --error: #b91c1c;
  --aviso: #b45309;
  --anillo-foco: 0 0 0 2px var(--blanco), 0 0 0 4px var(--azul);
  --sombra-1: 0 1px 2px rgba(10, 30, 74, 0.08);
  --sombra-2: 0 6px 16px rgba(10, 30, 74, 0.12);
  --sombra-3: 0 12px 32px rgba(10, 30, 74, 0.16);
  --esp-1: 4px;
  --esp-2: 8px;
  --esp-3: 12px;
  --esp-4: 16px;
  --esp-5: 24px;
  --esp-6: 32px;
  --esp-7: 48px;
  --esp-8: 64px;
  --dur-rapida: 150ms;
  --dur: 200ms;
  --curva: cubic-bezier(.2, .8, .2, 1);
  --esqueleto-base: #e8eefb;
  --esqueleto-brillo: #f4f6fb;
}
```

2. En la regla `.flotante`, cambia `box-shadow: 0 12px 32px rgba(10, 30, 74, 0.16);` por
   `box-shadow: var(--sombra-3);` (mismo valor, ahora como token).
3. Corre los tres comandos de **Verify**. `probar-navegador.mjs` es el primer arranque real del sitio en
   un navegador dentro de esta construcción: levanta `scripts/servir.mjs` y abre las 5 páginas. Si
   reporta desborde horizontal en 375x812 ya en este paso, el desborde es previo al cambio: corrígelo en
   `styles.css` dentro de este mismo paso (con `min-width: 0` o `max-width: 100%` en el elemento que
   reporta, nunca con `overflow-x: hidden` en `body`) antes de seguir.

No toques nada fuera de `:root` y `.flotante`. Los estados (paso 2) y los esqueletos (paso 4) van después.

**Files**

- `public/assets/css/styles.css`

**Acceptance**

Copiado tal cual del arreglo `acceptance` de esta tarea en `tasks.json`. Cada uno lo decide un comando de abajo, en esta máquina, durante la construcción.

1. **WHEN** `node scripts/verificar.mjs tokens` corre **THE SYSTEM SHALL** imprimir `OK tokens` y salir 0: todos los tokens originales de `:root` conservan su valor y existen `--acento-hover` #e0ad12, `--exito` #15803d, `--error` #b91c1c, `--aviso` #b45309, `--anillo-foco`, `--sombra-1` a `--sombra-3`, `--esp-1` a `--esp-8` (4 a 64px), `--dur-rapida` 150ms, `--dur` 200ms, `--curva` cubic-bezier(.2,.8,.2,1), `--esqueleto-base` #e8eefb y `--esqueleto-brillo` #f4f6fb.
2. **WHEN** `node scripts/verificar.mjs tokens` calcula el contraste WCAG de texto/blanco, texto-2/blanco, tenue/fondo, blanco/marino, marino/acento, marino/acento-hover, azul/blanco, exito/blanco, error/blanco y aviso/blanco **THE SYSTEM SHALL** encontrar cada par en 4.5:1 o más.
3. **WHEN** `node scripts/verificar.mjs html` corre **THE SYSTEM SHALL** salir 0: las 5 páginas conservan `lang="es-MX"`, `noindex`, su `data-page` y la carga de data.js antes que site.js.
4. **WHEN** `node scripts/probar-navegador.mjs` corre **THE SYSTEM SHALL** servir `public/` en 127.0.0.1, abrir las 5 páginas en 375x812 y 1280x800 con el Chrome del sistema y salir 0 sin desborde horizontal ni errores de consola distintos de "Failed to load resource".
5. **WHEN** `node --check public/assets/js/site.js` corre **THE SYSTEM SHALL** salir 0.

**Verify** — cada comando, en orden, desde la raíz del repo. Cada uno sale 0 cuando la tarea está bien; la tarea está hecha cuando el último sale 0.

```bash
node scripts/verificar.mjs html tokens   # expect: imprime OK html y OK tokens; exit 0
node --check public/assets/js/site.js    # expect: sin salida; exit 0
node scripts/probar-navegador.mjs        # expect: una línea OK por página y vista, ninguna FALLA; exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 01 (E1-T1): tokens de diseño" && git tag -f paso-01
# rollback si el paso 2 sale mal: git reset --hard paso-01
```

Córrelo después de que el último comando de **Verify** salga 0 y antes de empezar la siguiente tarea. La etiqueta es el valor `checkpoint` de `tasks.json` (`paso-01`), tal cual.

### `E1-T2` — Añadir estados de interacción en styles.css

**Depends on:** `E1-T1` · **Priority:** p1 — metadato para recortes de alcance, no un orden de ejecución · **Paso del blueprint:** 2

Botones, chips, tarjetas clicables y campos tienen hover, active, foco con anillo doble, deshabilitado, ocupado (spinner) e inválido, todo anulable con movimiento reducido.

Edita solo `public/assets/css/styles.css`. Usa los tokens del paso 1.

1. Reemplaza estas líneas exactas del archivo (cada una aparece una sola vez):

| Línea actual (exacta) | Línea nueva (exacta) |
|---|---|
| `:focus-visible { outline: 3px solid var(--azul); outline-offset: 2px; border-radius: 6px; }` | `:focus-visible { outline: 2px solid transparent; outline-offset: 2px; box-shadow: var(--anillo-foco); border-radius: 6px; }` |
| `.btn-primario:hover { background: var(--marino-2); color: var(--blanco); }` | `.btn-primario:hover:not(:disabled):not([aria-disabled="true"]) { background: var(--marino-2); color: var(--blanco); }` |
| `.btn-borde:hover { border-color: var(--marino); }` | `.btn-borde:hover:not(:disabled):not([aria-disabled="true"]) { border-color: var(--marino); }` |
| `.btn-acento:hover { color: var(--marino); filter: brightness(0.95); }` | `.btn-acento:hover:not(:disabled):not([aria-disabled="true"]) { color: var(--marino); background: var(--acento-hover); }` |
| `a.tarjeta:hover, button.tarjeta:hover { border-color: var(--marino); color: var(--texto); }` | `a.tarjeta:hover, button.tarjeta:hover:not(:disabled) { border-color: var(--marino); color: var(--texto); transform: translateY(-2px); box-shadow: var(--sombra-2); }` |
| `.tema:hover { color: var(--blanco); outline: 2px solid var(--acento); }` | `.tema:hover { color: var(--blanco); outline: 2px solid var(--acento); transform: translateY(-2px); box-shadow: var(--sombra-2); }` |
| `.asesor:hover { outline: 2px solid var(--acento); }` | `.asesor:hover { outline: 2px solid var(--acento); transform: translateY(-2px); box-shadow: var(--sombra-2); }` |

2. Pega este bloque completo justo antes de la última línea del archivo
   (`[hidden] { display: none !important; }`), que debe seguir siendo la última:

```css
/* Estados de interacción (paso 2) */
.btn, .tarjeta, .tema, .asesor, .campo input, .campo select { transition: background-color var(--dur) var(--curva), border-color var(--dur) var(--curva), box-shadow var(--dur) var(--curva), transform var(--dur-rapida) var(--curva), opacity var(--dur) var(--curva); }
.btn:active:not(:disabled):not([aria-disabled="true"]) { transform: translateY(1px) scale(.98); }
.btn:disabled, .btn[aria-disabled="true"] { opacity: .55; cursor: not-allowed; transform: none; }
.btn[aria-busy="true"] { position: relative; color: transparent !important; pointer-events: none; }
.btn[aria-busy="true"]::after { content: ""; position: absolute; inset: 0; margin: auto; width: 18px; height: 18px; border: 2px solid var(--marino); border-right-color: transparent; border-radius: 50%; animation: girar 700ms linear infinite; }
.btn-primario[aria-busy="true"]::after { border-color: var(--blanco); border-right-color: transparent; }
@keyframes girar { to { transform: rotate(360deg); } }
a.tarjeta:active, button.tarjeta:active:not(:disabled), .tema:active, .asesor:active { transform: translateY(0); box-shadow: var(--sombra-1); }
.campo input:hover, .campo select:hover { border-color: var(--marino); }
.campo input:disabled, .campo select:disabled { opacity: .55; cursor: not-allowed; }
.campo input:user-invalid, .campo select:user-invalid { border-color: var(--error); }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
  .btn:active:not(:disabled):not([aria-disabled="true"]), a.tarjeta:hover, button.tarjeta:hover:not(:disabled), .tema:hover, .asesor:hover { transform: none; }
}
```

El bloque de movimiento reducido existente (`@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }`)
se queda como está; el nuevo bloque lo complementa. Los selectores de atributo van con comillas
dobles exactamente como arriba: `verificar.mjs estados` los busca así.

**Files**

- `public/assets/css/styles.css`

**Acceptance**

Copiado tal cual del arreglo `acceptance` de esta tarea en `tasks.json`. Cada uno lo decide un comando de abajo, en esta máquina, durante la construcción.

1. **WHEN** `node scripts/verificar.mjs estados` corre **THE SYSTEM SHALL** encontrar reglas para `.btn:active`, `.btn:disabled`, `.btn[aria-disabled="true"]`, `.btn[aria-busy="true"]` y su `::after` animado con `@keyframes girar` (rotate).
2. **WHEN** `node scripts/verificar.mjs estados` revisa foco y tarjetas **THE SYSTEM SHALL** encontrar `:focus-visible` con `var(--anillo-foco)`, `a.tarjeta:hover`/`button.tarjeta:hover` con `transform`, `.btn-acento:hover` con `var(--acento-hover)` y una regla `:user-invalid`.
3. **WHEN** `node scripts/verificar.mjs estados` revisa el movimiento **THE SYSTEM SHALL** encontrar un bloque `@media (prefers-reduced-motion: reduce)` que anula `animation` y `transition`, y ningún `filter: brightness` en `styles.css`.
4. **WHEN** `node scripts/verificar.mjs html tokens estados` corre **THE SYSTEM SHALL** salir 0.
5. **WHEN** `node scripts/probar-navegador.mjs` corre **THE SYSTEM SHALL** salir 0.

**Verify** — cada comando, en orden, desde la raíz del repo. Cada uno sale 0 cuando la tarea está bien; la tarea está hecha cuando el último sale 0.

```bash
node scripts/verificar.mjs html tokens estados   # expect: tres líneas OK; exit 0
node scripts/probar-navegador.mjs                # expect: ninguna FALLA; exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 02 (E1-T2): estados de interacción" && git tag -f paso-02
# rollback si el paso 3 sale mal: git reset --hard paso-02
```

Córrelo después de que el último comando de **Verify** salga 0 y antes de empezar la siguiente tarea. La etiqueta es el valor `checkpoint` de `tasks.json` (`paso-02`), tal cual.

### `E1-T3` — Preparar site.js para esqueletos y carga de imágenes

**Depends on:** nada (solo el Bootstrap) · **Priority:** p1 — metadato para recortes de alcance, no un orden de ejecución · **Paso del blueprint:** 3

site.js retira esqueletos (`listo()`), marca cada contenedor con `aria-busy="false"` y carga imágenes con brillo y fundido, antes de que el HTML tenga esqueletos.

Edita solo `public/assets/js/site.js`, en ES5 (`var`, `function`; nada de `=>`, `let`/`const`,
`class`, acento grave, `...` ni `async`). Este paso prepara el JavaScript **antes** de poner los
esqueletos en el HTML (paso 4): así ningún paso deja el sitio con esqueletos que nadie retira y el
gate del navegador de los pasos 1 y 2 sigue en verde. Mientras el HTML no tenga esqueletos, `listo()`
solo pone `aria-busy="false"`, que es inofensivo.

1. Justo después de la línea `  function vaciar(e) { while (e && e.firstChild) e.removeChild(e.firstChild); return e; }`
   agrega los ayudantes:

```js
  /* Contenedor listo: quita los esqueletos del HTML estático y avisa que terminó de cargar. */
  function listo(caja) {
    if (!caja) return caja;
    var restos = caja.querySelectorAll("[data-esqueleto]");
    for (var i = 0; i < restos.length; i++) restos[i].parentNode.removeChild(restos[i]);
    caja.setAttribute("aria-busy", "false");
    return caja;
  }
  /* Red de seguridad al terminar la página: no queda ningún esqueleto ni aria-busy="true" fuera de botones. */
  function listosTodos() {
    var restos = document.querySelectorAll("[data-esqueleto]");
    for (var i = 0; i < restos.length; i++) if (restos[i].parentNode) restos[i].parentNode.removeChild(restos[i]);
    var ocupados = document.querySelectorAll('[aria-busy="true"]');
    for (var j = 0; j < ocupados.length; j++) if (ocupados[j].tagName !== "BUTTON") ocupados[j].setAttribute("aria-busy", "false");
  }
```

2. Reemplaza la función `conImagen` completa (con su comentario `/* Imagen con respaldo … */`) por:

```js
  /* Imagen con respaldo: mientras carga, la caja brilla (clase "cargando"); al cargar entra con fundido;
     si falla, queda lo que ya había en la caja (iniciales o logo). */
  function conImagen(caja, ruta, alt) {
    if (!ruta) return caja;
    var img = new Image();
    img.alt = alt || "";
    img.decoding = "async";
    caja.classList.add("cargando");
    img.onload = function () { caja.classList.remove("cargando"); img.className = "entra"; vaciar(caja).appendChild(img); };
    img.onerror = function () { caja.classList.remove("cargando"); };
    img.src = media(ruta);
    return caja;
  }
```

3. En `armazon()`, reemplaza el bloque `document.querySelectorAll("img[data-media]").forEach(…);` (las
   fotos de historia) por:

```js
    document.querySelectorAll("img[data-media]").forEach(function (img) {
      var marco = img.parentNode;
      img.decoding = "async";
      marco.classList.add("cargando");
      img.addEventListener("load", function () { marco.classList.remove("cargando"); img.classList.add("entra"); });
      img.addEventListener("error", function () { marco.classList.remove("cargando"); img.hidden = true; });
      img.src = media(img.getAttribute("data-media"));
    });
```

4. En `abrirEvento()`, reemplaza la línea que empieza con `    else if (ev.imagen) { var cartel` por:

```js
    else if (ev.imagen) { var cartel = h("img", { class: "cartel cargando", alt: "Cartel del evento", decoding: "async" }); cartel.onload = function () { cartel.classList.remove("cargando"); cartel.classList.add("entra"); }; cartel.onerror = function () { cartel.hidden = true; }; cartel.src = media(ev.imagen); c.appendChild(cartel); }
```

   y la línea que empieza con `      fotos.forEach(function (x) { var i = h("img"` por:

```js
      fotos.forEach(function (x) { var i = h("img", { class: "cargando", alt: "Fotografía del evento", loading: "lazy", decoding: "async" }); i.onload = function () { i.classList.remove("cargando"); i.classList.add("entra"); }; i.onerror = function () { i.hidden = true; }; i.src = media(x); g.appendChild(i); });
```

5. Reemplaza la función `aviso()` completa por esta versión, que dibuja el texto importado o, si no
   hay, el mismo respaldo que hoy está escrito en `aviso-privacidad.html`:

```js
  function aviso() {
    var t = D.avisoPrivacidad || [], caja = listo(vaciar($("#aviso-texto")));
    if (!caja) return;
    if (t.length) { t.forEach(function (p) { caja.appendChild(h("p", { text: p })); }); return; }
    caja.appendChild(h("p", { text: "El Aviso de Privacidad vigente de la Academia Mexicana de Informática, A.C. puede consultarse en el sitio oficial." }));
    caja.appendChild(h("p", null, h("a", { class: "btn btn-primario", href: "https://amiac.org/aviso-privacidad.html", rel: "noopener", text: "Consultar el Aviso de Privacidad" })));
  }
```

6. Pasa por `listo()` cada contenedor dinámico la primera vez que el código lo busca. Cada fragmento
   "Antes" aparece exactamente una vez en `site.js`; reemplázalo por su "Después":

   a) Antes:

```js
    var cc = vaciar($("#cifras"));
```

   Después:

```js
    var cc = listo(vaciar($("#cifras")));
```

   b) Antes:

```js
    var er = vaciar($("#eventos-recientes"));
```

   Después:

```js
    var er = listo(vaciar($("#eventos-recientes")));
```

   c) Antes:

```js
    var tm = vaciar($("#temas"));
```

   Después:

```js
    var tm = listo(vaciar($("#temas")));
```

   d) Antes:

```js
    var mr = vaciar($("#miembros-recientes"));
```

   Después:

```js
    var mr = listo(vaciar($("#miembros-recientes")));
```

   e) Antes:

```js
    var pubs = vaciar($("#pubs"));
```

   Después:

```js
    var pubs = listo(vaciar($("#pubs")));
```

   f) Antes:

```js
    var vd = $("#video-destacado");
    if (conVideo && vd) {
      vaciar(vd).appendChild(
```

   Después:

```js
    var vd = listo(vaciar($("#video-destacado")));
    if (!conVideo && vd) vd.appendChild(h("p", { class: "vacio", text: "Aún no hay grabaciones disponibles." }));
    if (conVideo && vd) {
      vd.appendChild(
```

   g) Antes:

```js
    var l = vaciar($("#linea-lista")), pres = D.presidencias || [];
```

   Después:

```js
    var l = listo(vaciar($("#linea-lista"))), pres = D.presidencias || [];
```

   h) Antes:

```js
    var e = vaciar($("#estatutos-docs"));
```

   Después:

```js
    var e = listo(vaciar($("#estatutos-docs")));
```

   i) Antes:

```js
    var p = vaciar($("#publicaciones-docs"));
```

   Después:

```js
    var p = listo(vaciar($("#publicaciones-docs")));
```

   j) Antes:

```js
    var tabs = vaciar($("#periodos")), lista = $("#directivo-lista");
```

   Después:

```js
    var tabs = listo(vaciar($("#periodos"))), lista = listo(vaciar($("#directivo-lista")));
```

   k) Antes:

```js
    var as = vaciar($("#asesor-lista"));
```

   Después:

```js
    var as = listo(vaciar($("#asesor-lista")));
```

   l) Antes:

```js
    var rej = $("#miembros"), mas = $("#mas"), cuenta = $("#cuenta-m"), ficha = $("#ficha");
```

   Después:

```js
    var rej = listo(vaciar($("#miembros"))), mas = $("#mas"), cuenta = listo(vaciar($("#cuenta-m"))), ficha = listo(vaciar($("#ficha")));
```

   m) Antes:

```js
    var ev = D.eventos || [], ult = ev[0];
    if (ult) {
      $("#ultimo-titulo").textContent = ult.titulo;
      $("#ultimo-fecha").textContent = fecha(ult.fecha).largo;
      conImagen($("#ultimo-imagen"), ult.imagen, "Cartel de " + ult.titulo);
      $("#ultimo-btn").addEventListener("click", function () { abrirEvento(ult); });
    }
```

   Después:

```js
    var ev = D.eventos || [], ult = ev[0];
    var uImg = listo(vaciar($("#ultimo-imagen"))), uTit = listo(vaciar($("#ultimo-titulo"))), uFec = listo(vaciar($("#ultimo-fecha")));
    if (ult) {
      uTit.textContent = ult.titulo;
      uFec.textContent = fecha(ult.fecha).largo;
      conImagen(uImg, ult.imagen, "Cartel de " + ult.titulo);
      $("#ultimo-btn").addEventListener("click", function () { abrirEvento(ult); });
    } else {
      uTit.textContent = "Aún no hay eventos registrados.";
      $("#ultimo-btn").hidden = true;
    }
```

   n) Antes:

```js
    var fa = $("#filtro-anios"), ft = $("#filtro-temas"), lista = $("#eventos-lista"), cuenta = $("#cuenta-ev"), buscar = $("#buscar-ev");
```

   Después:

```js
    var fa = listo(vaciar($("#filtro-anios"))), ft = listo(vaciar($("#filtro-temas"))), lista = listo(vaciar($("#eventos-lista"))), cuenta = listo(vaciar($("#cuenta-ev"))), buscar = $("#buscar-ev");
```

7. En `contacto()`, reemplaza la línea `    if (r) Object.keys(meta.redes || {}).forEach(function (k) { r.appendChild(h("a", { class: "btn btn-borde btn-chico", href: meta.redes[k], rel: "noopener", text: k })); });`
   por `    if (r) { vaciar(r); Object.keys(meta.redes || {}).forEach(function (k) { r.appendChild(h("a", { class: "btn btn-borde btn-chico", href: meta.redes[k], rel: "noopener", text: k })); }); listo(r); }`
   (el resto de `contacto()` lo reescribe el paso 7).
8. En la última línea del IIFE, después de
   `  ({ inicio: inicio, academia: academia, comunidad: comunidad, eventos: eventos, aviso: aviso }[pagina] || function () {})();`
   agrega una línea `  listosTodos();`.

Las clases `cargando` y `entra` todavía no tienen estilos: el paso 4 los agrega. Sin ellos el sitio se
ve igual que hoy.

**Files**

- `public/assets/js/site.js`

**Acceptance**

Copiado tal cual del arreglo `acceptance` de esta tarea en `tasks.json`. Cada uno lo decide un comando de abajo, en esta máquina, durante la construcción.

1. **WHEN** `node --check public/assets/js/site.js` corre **THE SYSTEM SHALL** salir 0.
2. **WHEN** `node scripts/verificar.mjs html` corre **THE SYSTEM SHALL** salir 0, incluida la revisión ES5 de site.js (sin `=>`, acento grave, `let`/`const`, `class`, `...` ni `async`/`await`).
3. **WHEN** `grep -q 'function listo(caja)' public/assets/js/site.js` y `grep -q 'listosTodos();' public/assets/js/site.js` corren **THE SYSTEM SHALL** salir 0: existe el ayudante que quita `[data-esqueleto]` y pone `aria-busy="false"`, y la red de seguridad corre al terminar cada página.
4. **WHEN** `grep -q 'classList.add("cargando")' public/assets/js/site.js` corre **THE SYSTEM SHALL** salir 0: `conImagen()` marca la caja con `cargando` mientras la imagen carga.
5. **WHEN** `node scripts/probar-navegador.mjs` corre **THE SYSTEM SHALL** salir 0 sin ningún `pageerror`.

**Verify** — cada comando, en orden, desde la raíz del repo. Cada uno sale 0 cuando la tarea está bien; la tarea está hecha cuando el último sale 0.

```bash
node --check public/assets/js/site.js                          # expect: sin salida; exit 0
node scripts/verificar.mjs html                                # expect: OK html; exit 0
grep -q 'function listo(caja)' public/assets/js/site.js        # expect: exit 0
grep -q 'listosTodos();' public/assets/js/site.js              # expect: exit 0
grep -q 'classList.add("cargando")' public/assets/js/site.js   # expect: exit 0
node scripts/probar-navegador.mjs                              # expect: ninguna FALLA; exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 03 (E1-T3): site.js retira esqueletos y carga imágenes con brillo" && git tag -f paso-03
# rollback si el paso 4 sale mal: git reset --hard paso-03
```

Córrelo después de que el último comando de **Verify** salga 0 y antes de empezar la siguiente tarea. La etiqueta es el valor `checkpoint` de `tasks.json` (`paso-03`), tal cual.

### `E1-T4` — Marcar esqueletos en las 5 páginas

**Depends on:** `E1-T1`, `E1-T3` · **Priority:** p1 — metadato para recortes de alcance, no un orden de ejecución · **Paso del blueprint:** 4

Cada contenedor dinámico de las 5 páginas arranca con `aria-busy="true"` y esqueletos del tamaño de lo que reemplazan, con brillo animado y estático en movimiento reducido.

Edita `public/assets/css/styles.css` y las 5 páginas `public/*.html`. El JavaScript del paso 3 ya
retira lo que aquí se agrega.

1. Pega este bloque en `styles.css` justo antes de la última línea (`[hidden] { display: none !important; }`):

```css
/* Esqueletos de carga (paso 4) */
.esqueleto { display: block; background: linear-gradient(90deg, var(--esqueleto-base) 25%, var(--esqueleto-brillo) 50%, var(--esqueleto-base) 75%) !important; background-size: 200% 100% !important; border-color: transparent !important; border-radius: 12px; animation: brillo 1.4s linear infinite; }
.esqueleto-tarjeta { height: 330px; border-radius: var(--radio); }
.esqueleto-avatar { width: 84px; height: 84px; border-radius: 50%; flex-shrink: 0; }
.esqueleto-linea { height: 16px; border-radius: 8px; margin: 6px 0; max-width: 100%; }
.esqueleto-cifra { height: 104px; border-radius: 20px; }
.cargando { background-image: linear-gradient(90deg, var(--esqueleto-base) 25%, var(--esqueleto-brillo) 50%, var(--esqueleto-base) 75%) !important; background-size: 200% 100% !important; animation: brillo 1.4s linear infinite; }
.entra { animation: aparecer var(--dur) var(--curva) both; }
@keyframes brillo { from { background-position: 100% 0; } to { background-position: -100% 0; } }
@keyframes aparecer { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .esqueleto, .cargando, .entra { animation: none; }
}
```

2. En cada página, al elemento con cada `id` de la tabla agrégale el atributo `aria-busy="true"` (sin
   tocar sus demás atributos) y reemplaza su contenido actual por el marcado de la columna "Hijo
   esqueleto", repetido las veces indicadas. Las medidas imitan lo que site.js dibuja después, para que
   la página no salte al cargar. En `aviso-privacidad.html` esto sustituye los dos párrafos de respaldo de
   `#aviso-texto`: el paso 3 ya los dibuja desde `site.js` cuando no hay texto importado.

| Página | Contenedor | Hijo esqueleto (marcado exacto) | Veces |
|---|---|---|---|
| `index.html` | `#cifras` | `<div class="esqueleto esqueleto-cifra" data-esqueleto aria-hidden="true"></div>` | 4 |
| `index.html` | `#eventos-recientes` | `<div class="esqueleto esqueleto-tarjeta" data-esqueleto aria-hidden="true"></div>` | 4 |
| `index.html` | `#temas` | `<div class="esqueleto esqueleto-tarjeta" style="height:84px;border-radius:20px" data-esqueleto aria-hidden="true"></div>` | 6 |
| `index.html` | `#miembros-recientes` | `<div class="tarjeta persona" data-esqueleto aria-hidden="true"><span class="esqueleto esqueleto-avatar"></span><span class="esqueleto esqueleto-linea" style="width:80%"></span><span class="esqueleto esqueleto-linea" style="width:40%"></span></div>` | 6 |
| `index.html` | `#pubs` | `<span class="esqueleto esqueleto-linea" style="height:40px" data-esqueleto aria-hidden="true"></span>` | 3 |
| `index.html` | `#video-destacado` | `<div class="esqueleto esqueleto-tarjeta" style="height:360px" data-esqueleto aria-hidden="true"></div>` | 1 |
| `index.html` | `#redes` | `<span class="esqueleto esqueleto-linea" style="width:104px;height:44px;border-radius:999px;margin:0" data-esqueleto aria-hidden="true"></span>` | 4 |
| `academia.html` | `#linea-lista` | `<li class="esqueleto esqueleto-linea" style="height:76px;border-radius:18px;margin:0" data-esqueleto aria-hidden="true"></li>` | 6 |
| `academia.html` | `#estatutos-docs` | `<div class="esqueleto esqueleto-tarjeta" style="height:240px" data-esqueleto aria-hidden="true"></div>` | 2 |
| `academia.html` | `#publicaciones-docs` | `<div class="esqueleto esqueleto-tarjeta" style="height:240px" data-esqueleto aria-hidden="true"></div>` | 2 |
| `comunidad.html` | `#periodos` | `<span class="esqueleto esqueleto-linea" style="width:120px;height:44px;border-radius:999px;margin:0" data-esqueleto aria-hidden="true"></span>` | 3 |
| `comunidad.html` | `#directivo-lista` | `<div class="esqueleto esqueleto-tarjeta" style="height:106px" data-esqueleto aria-hidden="true"></div>` | 6 |
| `comunidad.html` | `#asesor-lista` | `<div class="esqueleto esqueleto-tarjeta" style="height:100px;border-radius:20px" data-esqueleto aria-hidden="true"></div>` | 6 |
| `comunidad.html` | `#miembros` | `<div class="tarjeta persona" data-esqueleto aria-hidden="true"><span class="esqueleto esqueleto-avatar"></span><span class="esqueleto esqueleto-linea" style="width:80%"></span><span class="esqueleto esqueleto-linea" style="width:40%"></span></div>` | 12 |
| `comunidad.html` | `#ficha` | `<div data-esqueleto aria-hidden="true" style="width:100%"><span class="esqueleto" style="width:100%;aspect-ratio:4/3;border-radius:20px"></span><span class="esqueleto esqueleto-linea" style="width:40%;margin-top:14px"></span><span class="esqueleto esqueleto-linea" style="width:70%;height:24px"></span></div>` | 1 |
| `comunidad.html` | `#cuenta-m` | `<span class="esqueleto esqueleto-linea" style="display:inline-block;width:120px;margin:0" data-esqueleto aria-hidden="true"></span>` | 1 |
| `eventos.html` | `#ultimo-imagen` | `<span class="esqueleto" style="width:100%;min-height:200px;border-radius:0" data-esqueleto aria-hidden="true"></span>` | 1 |
| `eventos.html` | `#ultimo-titulo` | `<span class="esqueleto esqueleto-linea" style="height:40px;width:80%" data-esqueleto aria-hidden="true"></span>` | 1 |
| `eventos.html` | `#ultimo-fecha` | `<span class="esqueleto esqueleto-linea" style="width:40%" data-esqueleto aria-hidden="true"></span>` | 1 |
| `eventos.html` | `#filtro-anios` | `<span class="esqueleto esqueleto-linea" style="width:96px;height:44px;border-radius:999px;margin:0" data-esqueleto aria-hidden="true"></span>` | 5 |
| `eventos.html` | `#filtro-temas` | `<span class="esqueleto esqueleto-linea" style="width:150px;height:44px;border-radius:999px;margin:0" data-esqueleto aria-hidden="true"></span>` | 6 |
| `eventos.html` | `#eventos-lista` | `<div class="esqueleto esqueleto-tarjeta" style="height:106px;border-radius:20px" data-esqueleto aria-hidden="true"></div>` | 4 |
| `eventos.html` | `#cuenta-ev` | `<span class="esqueleto esqueleto-linea" style="display:inline-block;width:120px;margin:0" data-esqueleto aria-hidden="true"></span>` | 1 |
| `aviso-privacidad.html` | `#aviso-texto` | `<span class="esqueleto esqueleto-linea" data-esqueleto aria-hidden="true"></span>` | 4 |

   Ejemplo del resultado para `#cifras` en `index.html`:

```html
  <div class="contenedor rejilla compacta cifras" id="cifras" aria-busy="true"><div class="esqueleto esqueleto-cifra" data-esqueleto aria-hidden="true"></div><div class="esqueleto esqueleto-cifra" data-esqueleto aria-hidden="true"></div><div class="esqueleto esqueleto-cifra" data-esqueleto aria-hidden="true"></div><div class="esqueleto esqueleto-cifra" data-esqueleto aria-hidden="true"></div></div>
```

`#ultimo-titulo`, `#ultimo-fecha`, `#cuenta-m` y `#cuenta-ev` son de texto simple: llevan una sola
`.esqueleto-linea`. El `<ol id="linea-lista">` recibe `<li>` (un `<ol>` no admite `<div>` hijos).

**Files**

- `public/assets/css/styles.css`
- `public/*.html`

**Acceptance**

Copiado tal cual del arreglo `acceptance` de esta tarea en `tasks.json`. Cada uno lo decide un comando de abajo, en esta máquina, durante la construcción.

1. **WHEN** `node scripts/verificar.mjs esqueletos` revisa `styles.css` **THE SYSTEM SHALL** encontrar `.esqueleto` con `animation` y `@keyframes brillo`, y las clases `.esqueleto-tarjeta`, `.esqueleto-avatar`, `.esqueleto-linea`, `.esqueleto-cifra` y `.cargando`.
2. **WHEN** `node scripts/verificar.mjs esqueletos` revisa las páginas **THE SYSTEM SHALL** encontrar con `aria-busy="true"` y al menos un hijo `data-esqueleto` con `aria-hidden="true"` cada contenedor: index `#cifras #eventos-recientes #temas #miembros-recientes #pubs #video-destacado #redes`; academia `#linea-lista #estatutos-docs #publicaciones-docs`; comunidad `#periodos #directivo-lista #asesor-lista #miembros #ficha #cuenta-m`; eventos `#ultimo-imagen #ultimo-titulo #ultimo-fecha #filtro-anios #filtro-temas #eventos-lista #cuenta-ev`; aviso `#aviso-texto`.
3. **WHEN** `node scripts/probar-navegador.mjs` carga cada página en 375x812 y 1280x800 y espera `networkidle` **THE SYSTEM SHALL** encontrar cero `[data-esqueleto]` y cero `[aria-busy="true"]` fuera de botones, y salir 0.
4. **WHEN** `node scripts/verificar.mjs html` corre **THE SYSTEM SHALL** salir 0.

**Verify** — cada comando, en orden, desde la raíz del repo. Cada uno sale 0 cuando la tarea está bien; la tarea está hecha cuando el último sale 0.

```bash
node scripts/verificar.mjs html esqueletos   # expect: OK html y OK esqueletos; exit 0
node scripts/probar-navegador.mjs            # expect: ninguna FALLA; exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 04 (E1-T4): esqueletos en HTML y CSS" && git tag -f paso-04
# rollback si el paso 5 sale mal: git reset --hard paso-04
```

Córrelo después de que el último comando de **Verify** salga 0 y antes de empezar la siguiente tarea. La etiqueta es el valor `checkpoint` de `tasks.json` (`paso-04`), tal cual.

### `E1-T5` — Servir fuentes propias en lugar de Google Fonts

**Depends on:** nada (solo el Bootstrap) · **Priority:** p1 — metadato para recortes de alcance, no un orden de ejecución · **Paso del blueprint:** 5

Manrope e Inter se sirven como woff2 propios con `font-display: swap` y precarga de los dos pesos críticos; ninguna página depende de Google Fonts.

Crea `scripts/copiar-fuentes.mjs`, córrelo y cambia las 5 páginas y `styles.css` a las fuentes propias.
Los paquetes `@fontsource/manrope` y `@fontsource/inter` ya están instalados desde el Bootstrap (§10)
con las versiones de §11.

1. Crea `scripts/copiar-fuentes.mjs` con este contenido exacto:

```js
#!/usr/bin/env node
/**
 * Copia las fuentes woff2 (subconjunto latin) desde @fontsource a public/assets/fonts/.
 *
 *   node scripts/copiar-fuentes.mjs
 *
 * Requiere `npm install` previo. Re-ejecutable: sobrescribe con los mismos bytes.
 * Sale 0 si copió todas y 1 si falta algún archivo de origen.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DESTINO = path.join(RAIZ, "public", "assets", "fonts");
const FUENTES = [
  ["manrope", "manrope-latin-500-normal.woff2"],
  ["manrope", "manrope-latin-700-normal.woff2"],
  ["manrope", "manrope-latin-800-normal.woff2"],
  ["inter", "inter-latin-400-normal.woff2"],
  ["inter", "inter-latin-500-normal.woff2"],
  ["inter", "inter-latin-600-normal.woff2"],
];

fs.mkdirSync(DESTINO, { recursive: true });
let fallas = 0;
for (const [familia, archivo] of FUENTES) {
  const origen = path.join(RAIZ, "node_modules", "@fontsource", familia, "files", archivo);
  if (!fs.existsSync(origen)) {
    console.log(`FALLA: no existe node_modules/@fontsource/${familia}/files/${archivo} (¿corriste npm install?)`);
    fallas++;
    continue;
  }
  fs.copyFileSync(origen, path.join(DESTINO, archivo));
  console.log(`copiada public/assets/fonts/${archivo}`);
}
process.exitCode = fallas ? 1 : 0;
```

2. Córrelo: `node scripts/copiar-fuentes.mjs` (crea `public/assets/fonts/` con los seis woff2).
3. En `styles.css`, inserta este bloque justo después de la primera línea (`/* AMIAC — rediseño 2026 */`)
   y antes de `:root`:

```css
/* Fuentes propias (paso 5): subconjunto latin de @fontsource, copiadas por scripts/copiar-fuentes.mjs */
@font-face { font-family: "Manrope"; font-style: normal; font-weight: 500; font-display: swap; src: url("../fonts/manrope-latin-500-normal.woff2") format("woff2"); }
@font-face { font-family: "Manrope"; font-style: normal; font-weight: 700; font-display: swap; src: url("../fonts/manrope-latin-700-normal.woff2") format("woff2"); }
@font-face { font-family: "Manrope"; font-style: normal; font-weight: 800; font-display: swap; src: url("../fonts/manrope-latin-800-normal.woff2") format("woff2"); }
@font-face { font-family: "Inter"; font-style: normal; font-weight: 400; font-display: swap; src: url("../fonts/inter-latin-400-normal.woff2") format("woff2"); }
@font-face { font-family: "Inter"; font-style: normal; font-weight: 500; font-display: swap; src: url("../fonts/inter-latin-500-normal.woff2") format("woff2"); }
@font-face { font-family: "Inter"; font-style: normal; font-weight: 600; font-display: swap; src: url("../fonts/inter-latin-600-normal.woff2") format("woff2"); }
```

4. En cada una de las 5 páginas, reemplaza estas tres líneas exactas del `<head>`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
```

   por estas dos (quedan antes de `<link rel="stylesheet" href="assets/css/styles.css">`):

```html
<link rel="preload" href="assets/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/manrope-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
```

Los nombres de familia `"Manrope"` e `"Inter"` no cambian, así que `--titulos` y `--cuerpo` siguen
funcionando sin tocarlos.

**Files**

- `scripts/copiar-fuentes.mjs`
- `public/assets/fonts/*.woff2`
- `public/assets/css/styles.css`
- `public/*.html`

**Acceptance**

Copiado tal cual del arreglo `acceptance` de esta tarea en `tasks.json`. Cada uno lo decide un comando de abajo, en esta máquina, durante la construcción.

1. **WHEN** `node scripts/copiar-fuentes.mjs` corre después de `npm install` **THE SYSTEM SHALL** copiar a `public/assets/fonts/` manrope-latin-500/700/800-normal.woff2 e inter-latin-400/500/600-normal.woff2 y salir 0.
2. **WHEN** `node scripts/verificar.mjs fuentes` corre **THE SYSTEM SHALL** salir 0: ninguna página ni `styles.css` menciona `fonts.googleapis.com` o `fonts.gstatic.com`, y cada woff2 tiene su `@font-face` con `font-display: swap`.
3. **WHEN** `node scripts/verificar.mjs fuentes` revisa el `<head>` de las 5 páginas **THE SYSTEM SHALL** encontrar `<link rel="preload">` de `assets/fonts/inter-latin-400-normal.woff2` y `assets/fonts/manrope-latin-800-normal.woff2` con `as="font" type="font/woff2" crossorigin`.
4. **WHEN** `node scripts/verificar.mjs html` corre **THE SYSTEM SHALL** salir 0 (todo `href` local, incluidas las precargas, existe en disco).
5. **WHEN** `node scripts/probar-navegador.mjs` corre **THE SYSTEM SHALL** salir 0.

**Verify** — cada comando, en orden, desde la raíz del repo. Cada uno sale 0 cuando la tarea está bien; la tarea está hecha cuando el último sale 0.

```bash
node scripts/copiar-fuentes.mjs           # expect: seis líneas "copiada"; exit 0
node scripts/verificar.mjs html fuentes   # expect: OK html y OK fuentes; exit 0
node scripts/probar-navegador.mjs         # expect: ninguna FALLA; exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 05 (E1-T5): fuentes propias" && git tag -f paso-05
# rollback si el paso 6 sale mal: git reset --hard paso-05
```

Córrelo después de que el último comando de **Verify** salga 0 y antes de empezar la siguiente tarea. La etiqueta es el valor `checkpoint` de `tasks.json` (`paso-05`), tal cual.

### `E1-T6` — Optimizar imágenes estáticas y diferir scripts

**Depends on:** `E1-T5` · **Priority:** p1 — metadato para recortes de alcance, no un orden de ejecución · **Paso del blueprint:** 6

mapa y emblema se sirven como AVIF/WebP en `<picture>` con el original de respaldo, y los dos scripts de cada página llevan `defer`.

Crea `scripts/optimizar-imagenes.mjs` (con sus dos modos; aquí solo se usa `--estaticas`, el paso 10
usa `--importadas`), genera las variantes y cambia el HTML. `sharp` ya está instalado desde el
Bootstrap (§10).

1. Crea `scripts/optimizar-imagenes.mjs` con este contenido exacto:

```js
#!/usr/bin/env node
/**
 * Genera variantes AVIF/WebP con sharp.
 *
 *   node scripts/optimizar-imagenes.mjs --estaticas
 *     mapa.jpg y emblema.png de public/assets/img/ -> mapa-640.avif, mapa-640.webp, mapa.avif,
 *     mapa.webp y las mismas cuatro de emblema (640 px y ancho original).
 *
 *   node scripts/optimizar-imagenes.mjs --importadas
 *     un .webp hermano (máx. 800 px de ancho, calidad 78) de cada .jpg/.jpeg/.png bajo public/img/.
 *     Si todas salen bien escribe meta.webp = true en public/assets/js/data.js (solo esa clave);
 *     si alguna falla y meta.webp era true, lo regresa a false para que el sitio no pida .webp inexistentes.
 *
 * Re-ejecutable. Sale 0 si todo salió bien, 1 si algo falló y 2 si el modo falta o no existe.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ESTATICAS = path.join(RAIZ, "public", "assets", "img");
const IMPORTADAS = path.join(RAIZ, "public", "img");
const DATOS = path.join(RAIZ, "public", "assets", "js", "data.js");
const ENCABEZADO = "/* Contenido del sitio. Lo genera scripts/importar-contenido.mjs; no editar a mano. */\nwindow.AMIAC_DATA = ";
const CALIDAD_AVIF = 50;
const CALIDAD_WEBP = 78;
const ANCHO_CHICO = 640;
const ANCHO_IMPORTADAS = 800;

const rel = (p) => path.relative(RAIZ, p).split(path.sep).join("/");
function recorrer(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? recorrer(path.join(dir, d.name)) : [path.join(dir, d.name)]));
}

async function estaticas() {
  let fallas = 0;
  for (const archivo of ["mapa.jpg", "emblema.png"]) {
    const origen = path.join(ESTATICAS, archivo);
    const base = path.join(ESTATICAS, path.parse(archivo).name);
    try {
      const { width } = await sharp(origen).metadata();
      for (const [sufijo, ancho] of [["-640", Math.min(ANCHO_CHICO, width)], ["", width]]) {
        await sharp(origen).resize({ width: ancho }).avif({ quality: CALIDAD_AVIF, effort: 4 }).toFile(`${base}${sufijo}.avif`);
        await sharp(origen).resize({ width: ancho }).webp({ quality: CALIDAD_WEBP }).toFile(`${base}${sufijo}.webp`);
        console.log(`generadas ${rel(base)}${sufijo}.avif y .webp (${ancho} px)`);
      }
    } catch (e) {
      fallas++;
      console.log(`FALLA ${rel(origen)}: ${e.message}`);
    }
  }
  return fallas;
}

function marcarWebp(todasBien) {
  const texto = fs.readFileSync(DATOS, "utf8");
  const D = JSON.parse(texto.replace(/^[\s\S]*?window\.AMIAC_DATA\s*=\s*/, "").replace(/;\s*$/, ""));
  D.meta = D.meta || {};
  if (todasBien === (D.meta.webp === true)) return;
  if (!todasBien && D.meta.webp !== true) return;
  D.meta.webp = todasBien;
  fs.writeFileSync(DATOS, ENCABEZADO + JSON.stringify(D, null, 1) + ";\n");
  console.log(`public/assets/js/data.js: meta.webp = ${todasBien}`);
}

async function importadas() {
  if (!fs.existsSync(IMPORTADAS)) {
    console.log("FALLA: no existe public/img (corre antes node scripts/importar-contenido.mjs --descargar)");
    return 1;
  }
  const destinos = new Map();
  let fallas = 0;
  let nuevas = 0;
  let vigentes = 0;
  for (const origen of recorrer(IMPORTADAS).filter((f) => /\.(jpe?g|png)$/i.test(f))) {
    const destino = origen.replace(/\.(jpe?g|png)$/i, ".webp");
    if (destinos.has(destino)) {
      fallas++;
      console.log(`FALLA: ${rel(origen)} y ${rel(destinos.get(destino))} producirían el mismo ${rel(destino)}`);
      continue;
    }
    destinos.set(destino, origen);
    try {
      if (fs.existsSync(destino) && fs.statSync(destino).mtimeMs >= fs.statSync(origen).mtimeMs) {
        vigentes++;
        continue;
      }
      await sharp(origen).rotate().resize({ width: ANCHO_IMPORTADAS, withoutEnlargement: true }).webp({ quality: CALIDAD_WEBP }).toFile(destino);
      nuevas++;
    } catch (e) {
      fallas++;
      console.log(`FALLA ${rel(origen)}: ${e.message}`);
    }
  }
  console.log(`webp nuevos: ${nuevas}, ya vigentes: ${vigentes}, con error: ${fallas}`);
  marcarWebp(fallas === 0);
  return fallas;
}

const modo = process.argv[2];
if (modo === "--estaticas") process.exitCode = (await estaticas()) ? 1 : 0;
else if (modo === "--importadas") process.exitCode = (await importadas()) ? 1 : 0;
else {
  console.error("Uso: node scripts/optimizar-imagenes.mjs --estaticas | --importadas");
  process.exitCode = 2;
}
```

2. Córrelo: `node scripts/optimizar-imagenes.mjs --estaticas`. Escribe las 8 variantes en
   `public/assets/img/`.
3. En las 5 páginas, reemplaza
   `<script src="assets/js/data.js"></script>` y `<script src="assets/js/site.js"></script>` por
   `<script src="assets/js/data.js" defer></script>` y `<script src="assets/js/site.js" defer></script>`
   (mismo lugar, mismo orden).
4. En `index.html`, reemplaza la línea
   `      <img src="assets/img/mapa.jpg" alt="Ilustración de México conectado por redes digitales" width="1072" height="864">`
   por:

```html
      <picture>
        <source type="image/avif" srcset="assets/img/mapa-640.avif 640w, assets/img/mapa.avif 1072w" sizes="(max-width: 960px) 100vw, 560px">
        <source type="image/webp" srcset="assets/img/mapa-640.webp 640w, assets/img/mapa.webp 1072w" sizes="(max-width: 960px) 100vw, 560px">
        <img src="assets/img/mapa.jpg" alt="Ilustración de México conectado por redes digitales" width="1072" height="864" fetchpriority="high">
      </picture>
```

5. En `index.html` y en `eventos.html`, reemplaza
   `<img src="assets/img/emblema.png" alt="Emblema del 50 aniversario de la AMIAC, 1976-2026" width="1160" height="755">`
   por:

```html
<picture>
  <source type="image/avif" srcset="assets/img/emblema-640.avif 640w, assets/img/emblema.avif 1160w" sizes="(max-width: 960px) 100vw, 560px">
  <source type="image/webp" srcset="assets/img/emblema-640.webp 640w, assets/img/emblema.webp 1160w" sizes="(max-width: 960px) 100vw, 560px">
  <img src="assets/img/emblema.png" alt="Emblema del 50 aniversario de la AMIAC, 1976-2026" width="1160" height="755" loading="lazy" decoding="async">
</picture>
```

6. En `styles.css`: cambia `.portada .visual > img {` por `.portada .visual > img, .portada .visual > picture > img {`
   y agrega la línea `picture { display: block; }` justo después de
   `img { max-width: 100%; height: auto; display: block; }`.

Si `verificar.mjs presupuesto` reporta `mapa.avif` o `emblema.avif` por encima de 90 KB, baja
`CALIDAD_AVIF` en `scripts/optimizar-imagenes.mjs` de 5 en 5 (mínimo 35) y vuelve a correr
`--estaticas`; no cambies el límite.

**Files**

- `scripts/optimizar-imagenes.mjs`
- `public/assets/img/*.avif`
- `public/assets/img/*.webp`
- `public/*.html`
- `public/assets/css/styles.css`

**Acceptance**

Copiado tal cual del arreglo `acceptance` de esta tarea en `tasks.json`. Cada uno lo decide un comando de abajo, en esta máquina, durante la construcción.

1. **WHEN** `node scripts/optimizar-imagenes.mjs --estaticas` corre **THE SYSTEM SHALL** escribir en `public/assets/img/` mapa-640.avif, mapa-640.webp, mapa.avif, mapa.webp, emblema-640.avif, emblema-640.webp, emblema.avif y emblema.webp, y salir 0.
2. **WHEN** `node scripts/verificar.mjs imagenes` revisa index.html y eventos.html **THE SYSTEM SHALL** encontrar mapa y emblema dentro de `<picture>` con `<source type="image/avif">` y `<source type="image/webp">` (640 px y ancho original) y el `<img>` original con `width` y `height`; mapa con `fetchpriority="high"` y sin `loading`; emblema con `loading="lazy" decoding="async"`.
3. **WHEN** `node scripts/verificar.mjs imagenes` revisa las 5 páginas **THE SYSTEM SHALL** encontrar `defer` en `<script src="assets/js/data.js">` y `<script src="assets/js/site.js">`, en ese orden.
4. **WHEN** `node scripts/verificar.mjs presupuesto` corre **THE SYSTEM SHALL** salir 0: mapa.avif y emblema.avif ≤ 90 KB, cada woff2 ≤ 60 KB, styles.css y site.js ≤ 45 KB, data.js ≤ 300 KB.
5. **WHEN** `node scripts/verificar.mjs html` y `node scripts/probar-navegador.mjs` corren **THE SYSTEM SHALL** salir 0 (cada entrada de `srcset` existe en disco).

**Verify** — cada comando, en orden, desde la raíz del repo. Cada uno sale 0 cuando la tarea está bien; la tarea está hecha cuando el último sale 0.

```bash
node scripts/optimizar-imagenes.mjs --estaticas        # expect: cuatro líneas "generadas"; exit 0
node scripts/verificar.mjs html imagenes presupuesto   # expect: tres líneas OK; exit 0
node scripts/probar-navegador.mjs                      # expect: ninguna FALLA; exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 06 (E1-T6): picture AVIF/WebP y defer" && git tag -f paso-06
# rollback si el paso 7 sale mal: git reset --hard paso-06
```

Córrelo después de que el último comando de **Verify** salga 0 y antes de empezar la siguiente tarea. La etiqueta es el valor `checkpoint` de `tasks.json` (`paso-06`), tal cual.

### `E1-T7` — Conectar el boletín a Netlify Forms

**Depends on:** nada (solo el Bootstrap) · **Priority:** p0 — metadato para recortes de alcance, no un orden de ejecución · **Paso del blueprint:** 7

El formulario del boletín vive en el HTML estático con los atributos de Netlify Forms y site.js lo envía por XMLHttpRequest con estado ocupado, éxito y error.

Edita `public/index.html`, `public/assets/js/site.js` (ES5) y `public/assets/css/styles.css`.
Netlify solo registra formularios que están en el HTML desplegado, por eso el `<form>` queda en el
HTML estático con sus atributos de Netlify.

1. En `index.html`, reemplaza el `<form id="boletin" …>…</form>` completo (el `<p class="nota" id="boletin-msg" role="status"></p>` de abajo se queda igual) por:

```html
    <form id="boletin" name="boletin" method="POST" data-netlify="true" netlify-honeypot="bot-field" class="fila" style="width:100%;align-items:flex-end;gap:10px">
      <input type="hidden" name="form-name" value="boletin">
      <p class="sr"><label>No llenar este campo: <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
      <div class="campo"><label for="bol">Correo electrónico</label><input id="bol" name="email" type="email" required placeholder="nombre@correo.com" autocomplete="email"></div>
      <button class="btn btn-primario" type="submit">Suscribirme</button>
    </form>
```

2. En `site.js`, reemplaza la función `contacto()` completa por esta (conserva lo que hizo el paso 3 en
   `#redes`):

```js
  function contacto() {
    var correo = (meta.contacto || {}).email;
    var c = $("#contacto-correo");
    if (c && correo) { c.textContent = correo; c.href = "mailto:" + correo; }
    var r = $("#redes");
    if (r) { vaciar(r); Object.keys(meta.redes || {}).forEach(function (k) { r.appendChild(h("a", { class: "btn btn-borde btn-chico", href: meta.redes[k], rel: "noopener", text: k })); }); listo(r); }
    var f = $("#boletin");
    if (!f) return;
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = $("#boletin-msg"), boton = $('button[type="submit"]', f);
      if (!f.checkValidity()) { f.reportValidity(); return; }
      var datos = [];
      new FormData(f).forEach(function (valor, clave) { datos.push(encodeURIComponent(clave) + "=" + encodeURIComponent(valor)); });
      msg.className = "nota";
      msg.textContent = "";
      boton.setAttribute("aria-busy", "true");
      boton.disabled = true;
      function restaurar() { boton.removeAttribute("aria-busy"); boton.disabled = false; }
      function fallo() {
        msg.className = "nota nota-error";
        msg.textContent = correo ? "No pudimos registrar tu correo. Escríbenos a " + correo + "." : "No pudimos registrar tu correo. Intenta de nuevo más tarde.";
      }
      var xhr = new XMLHttpRequest();
      xhr.open("POST", "/");
      xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
      xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300) {
          msg.className = "nota nota-exito";
          msg.textContent = "Listo: te enviaremos la invitación a la próxima sesión.";
          f.reset();
        } else fallo();
        restaurar();
      };
      xhr.onerror = function () { fallo(); restaurar(); };
      xhr.send(datos.join("&"));
    });
  }
```

3. Pega este bloque en `styles.css` justo antes de la última línea (`[hidden] { display: none !important; }`):

```css
/* Mensajes del boletín (paso 7): texto blanco sobre --exito / --error, pares verificados ≥ 4.5:1 */
.nota-exito, .nota-error { padding: var(--esp-2) var(--esp-4); border-radius: 12px; font-weight: 600; color: var(--blanco); }
.nota-exito { background: var(--exito); }
.nota-error { background: var(--error); }
```

El servidor local (`scripts/servir.mjs`) responde 200 a `POST /`, igual que Netlify Forms; la prueba
`--boletin` además fuerza un 500 para comprobar el camino de error.

**Files**

- `public/index.html`
- `public/assets/js/site.js`
- `public/assets/css/styles.css`

**Acceptance**

Copiado tal cual del arreglo `acceptance` de esta tarea en `tasks.json`. Cada uno lo decide un comando de abajo, en esta máquina, durante la construcción.

1. **WHEN** `node scripts/verificar.mjs boletin` corre **THE SYSTEM SHALL** salir 0: index.html tiene `<form id="boletin" name="boletin" method="POST" data-netlify="true" netlify-honeypot="bot-field">` con `<input type="hidden" name="form-name" value="boletin">`, un campo `bot-field` y `#bol` con `name="email" type="email"`; site.js usa `XMLHttpRequest`, `aria-busy`, `nota-exito` y `nota-error`; styles.css define `.nota-exito` y `.nota-error`.
2. **WHEN** `node scripts/probar-navegador.mjs --boletin` envía `prueba@ejemplo.com` y el POST local a `/` tarda 300 ms **THE SYSTEM SHALL** mostrar `aria-busy="true"` en el botón de envío mientras dura la petición.
3. **WHEN** ese POST responde 200 **THE SYSTEM SHALL** poner texto y la clase `nota-exito` en `#boletin-msg`, vaciar `#bol` y dejar el botón sin `aria-busy="true"` y habilitado.
4. **WHEN** ese POST responde 500 **THE SYSTEM SHALL** poner la clase `nota-error` en `#boletin-msg` con un texto que incluye el correo de `meta.contacto.email` y dejar el botón habilitado.
5. **WHEN** `node --check public/assets/js/site.js` y `node scripts/verificar.mjs html` corren **THE SYSTEM SHALL** salir 0.

**Verify** — cada comando, en orden, desde la raíz del repo. Cada uno sale 0 cuando la tarea está bien; la tarea está hecha cuando el último sale 0.

```bash
node --check public/assets/js/site.js         # expect: sin salida; exit 0
node scripts/verificar.mjs html boletin       # expect: OK html y OK boletin; exit 0
node scripts/probar-navegador.mjs --boletin   # expect: incluye OK boletin-exito y OK boletin-error; exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 07 (E1-T7): boletín con Netlify Forms" && git tag -f paso-07
# rollback si el paso 8 sale mal: git reset --hard paso-07
```

Córrelo después de que el último comando de **Verify** salga 0 y antes de empezar la siguiente tarea. La etiqueta es el valor `checkpoint` de `tasks.json` (`paso-07`), tal cual.

---

## Epic acceptance

La épica está terminada cuando todas sus tareas están `done` **y**:

1. **WHEN** `node scripts/verificar.mjs html tokens estados esqueletos fuentes imagenes boletin presupuesto` corre **THE SYSTEM SHALL** imprimir una línea OK por grupo y salir 0.
2. **WHEN** `node scripts/probar-navegador.mjs --boletin` corre **THE SYSTEM SHALL** salir 0 con cero esqueletos vivos, sin desborde en 375x812 y con los caminos de éxito y error del boletín.

```bash
node scripts/verificar.mjs html tokens estados esqueletos fuentes imagenes boletin presupuesto
node --check public/assets/js/site.js
node scripts/probar-navegador.mjs --boletin
```

## Pitfalls

- **Poner esqueletos antes del JavaScript.** Por eso E1-T3 (site.js) va antes que E1-T4 (HTML): si el
  HTML tuviera esqueletos sin código que los retire, el gate del navegador de E1-T1 y E1-T2 quedaría en rojo.
- **`.esqueleto` sin `!important` en el fondo.** `.linea li` y `.tarjeta` tienen fondo blanco con más
  especificidad; el bloque del paso trae `!important` justamente por eso. No lo quites.
- **`loading="lazy"` en `new Image()`.** Una imagen fuera del DOM con `lazy` nunca carga y `conImagen`
  se queda esperando. Solo `decoding="async"` en las precargas.
- **Una regla de hover que sobrevive al estado deshabilitado.** Las hovers de `.btn-*` llevan
  `:not(:disabled):not([aria-disabled="true"])`; respeta esas líneas literales.
- **Texto verde sobre `--tinte`.** 4.31:1, no pasa AA. Los mensajes del boletín van en blanco sobre color.

## Before moving on

- [ ] Todas las tareas de esta épica están `done` en `tasks.json`; ninguna en `in_progress`.
- [ ] Todos los comandos de **Verify** de cada tarea pasaron, no solo el primero.
- [ ] Ningún comando de **Verify** se editó ni se saltó.
- [ ] **Cada tarea tiene su etiqueta de checkpoint** (`paso-01` … `paso-07`); `git tag -l 'paso-*'` las lista.
- [ ] El gate de la épica pasa desde la raíz del repo.
- [ ] Cada contrato "Produced" existe con la firma indicada.
- [ ] Ningún archivo fuera del subárbol cambió.
- [ ] Este proyecto no tiene variables de entorno: no hay `.env.example` que actualizar.
- [ ] Un commit por tarea, con el prefijo `paso NN (E1-T#)`, seguido de su etiqueta.
