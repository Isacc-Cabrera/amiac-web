# AMIAC: terminar el sitio — Blueprint (cambio brownfield)

> Generado por The Architect el 2026-11-30
> Shape: marketing-site · `knowledge/shapes/marketing-site.md`
> Runtime track: ts-node (solo para las herramientas en Node; el sitio es HTML/CSS/JS ES5 sin build) · `knowledge/runtime-tracks/ts-node.md`
> Emission mode: bundle (`blueprints/amiac-terminar-sitio/`)
> Blueprint version: 1
> Versions last verified: 2026-11-30 — ver §11 para la procedencia de cada paquete
> Repo destino: `C:\Users\angel\Proyectos_Linkedin\amiac-web` (Windows; todos los comandos son POSIX y corren en Git Bash desde la raíz del repo)

---

## 1. Visión general y no-objetivos

### Vision

El sitio rediseñado de la Academia Mexicana de Informática, A.C. (AMIAC) ya existe en `public/`: cinco
páginas estáticas que dibujan su contenido desde `window.AMIAC_DATA`. Este cambio lo **termina** para
publicarlo como vista previa en `https://amiac-rediseno.netlify.app`: tokens de diseño completos con
contraste AA, estados de interacción, esqueletos de carga sin saltos, fuentes e imágenes servidas
desde el propio sitio, el boletín conectado a Netlify Forms, el contenido real importado de amiac.org,
el código en un repo privado de GitHub y el primer deploy. Es para la comunidad de la AMIAC y para el
Consejo Directivo, que necesita revisar el sitio completo y funcionando antes de decidir el cambio de
dominio.

Todo se comprueba con dos scripts propios sin dependencias de terceros en el sitio:
`scripts/verificar.mjs` (análisis estático por grupos) y `scripts/probar-navegador.mjs` (las 5 páginas
en el Chrome del sistema, en móvil y escritorio).

### Users

| Persona | Qué viene a hacer | Frecuencia |
|---|---|---|
| Académico o académica de la AMIAC | Consultar el directorio, el Consejo, los estatutos y las publicaciones | mensual |
| Asistente a las sesiones | Ver el próximo evento, la reseña y el video de la última sesión, suscribirse al boletín | mensual |
| Consejo Directivo | Revisar la vista previa antes de aprobar el lanzamiento en el dominio definitivo | una vez, antes del lanzamiento |
| Mantenedor (Isacc Cabrera) | Refrescar contenido desde amiac.org y volver a publicar | cada sesión mensual |

### Current state

Mapa del repo leído el 2026-11-30:

| Aspecto | Hoy |
|---|---|
| Runtime del sitio | HTML + CSS + JS ES5 en una IIFE (`public/assets/js/site.js`, 21 850 bytes), sin framework, sin build |
| Contenido | `public/assets/js/data.js` define `window.AMIAC_DATA`; es la **semilla** (`meta.origen = "semilla"`, 90 académicos, 22 eventos, `meta.mediaBase = "https://amiac.org/"`) |
| Herramientas | `scripts/importar-contenido.mjs` (Node, sin dependencias, probado solo con HTML de ejemplo) y `scripts/semilla.py` |
| Manifiesto / lockfile | no hay `package.json`, ni lockfile, ni git, ni pruebas, ni linter |
| Despliegue | `netlify.toml` con `publish = "public"`, `X-Robots-Tag: noindex` y caché de 1 h en `/assets/*`; proyecto Netlify `amiac-rediseno` sin ningún deploy |
| Fuentes | Google Fonts (Manrope 500/700/800, Inter 400/500/600) con `<link>` que bloquea el render |
| Imágenes estáticas | `assets/img/emblema.png` 519 KB y `assets/img/mapa.jpg` 168 KB, sin variantes modernas |
| Boletín | `<form id="boletin">` sin `name` ni atributos de Netlify; `contacto()` solo muestra un aviso |
| Estados de UI | botones con `:hover` y `[aria-pressed]`; `.btn-acento:hover` usa `filter`; foco con `outline` simple |
| Agentes | no hay `CLAUDE.md` ni `AGENTS.md` |

Convenciones del repo que este blueprint respeta (ganan sobre los defaults de The Architect; las
discrepancias están en §20.3): nombres en español; ES5 en `site.js`; DOM con `h()`; sin dependencias
en runtime; `data.js` solo lo escriben herramientas; scripts de herramientas en `scripts/*.mjs` (ESM).

### Target state

| Aspecto | Después del cambio |
|---|---|
| Tokens | `:root` conserva los 16 tokens originales y añade estados, foco, sombras, espacio, movimiento y esqueletos; contraste AA comprobado por `verificar.mjs tokens` |
| Interacción | `.btn` (todas las variantes y chips), tarjetas clicables y campos con hover, active, foco con anillo doble, deshabilitado, ocupado (spinner) e inválido; todo el movimiento se anula con `prefers-reduced-motion` |
| Carga | 24 contenedores dinámicos con esqueletos y `aria-busy="true"` en el HTML; `site.js` los retira con `listo()`; imágenes con brillo y fundido |
| Rendimiento | fuentes woff2 propias con `font-display: swap` y precarga de dos pesos; mapa y emblema en `<picture>` AVIF/WebP; scripts con `defer`; fotos importadas en WebP |
| Boletín | Netlify Forms con honeypot; envío por XMLHttpRequest con estados ocupado, éxito y error |
| Contenido | importado de amiac.org (≥ 85 académicos, ≥ 20 eventos), fotos y PDF dentro de `public/`, videos aún en amiac.org |
| Herramientas | `package.json` con devDependencies exactas; `scripts/verificar.mjs`, `servir.mjs`, `probar-navegador.mjs`, `copiar-fuentes.mjs`, `optimizar-imagenes.mjs` |
| Publicación | git con etiquetas `paso-00`…`paso-14`, repo privado `Isacc-Cabrera/amiac-web`, deploy de producción en Netlify con `--no-build` |
| Agentes | `CLAUDE.md`, `AGENTS.md`, `.claude/settings.json`, una skill y una regla por rutas |

### Goals — v1 scope

1. El sitio se ve y se comporta igual en sus URLs actuales, pero con estados de interacción completos, carga sin saltos y contraste AA verificado.
2. El sitio no depende de amiac.org ni de Google para fuentes, fotos o documentos (solo los videos siguen fuera).
3. Las personas pueden suscribirse al boletín y las suscripciones llegan a Netlify Forms.
4. El código vive en un repo privado de la cuenta personal y el sitio está publicado como vista previa con `noindex`.
5. Un mantenedor puede refrescar el contenido con tres comandos documentados y comprobarlo con un cuarto.

### Non-Goals — explicitly out of scope for v1

| Not building | Why not now | Revisit when |
|---|---|---|
| Mover los videos de `amiac.org/multimediaEventos/` | Pesan demasiado para el repo y para el plan gratuito; requieren un alojamiento externo que nadie eligió | Se decida el lanzamiento en el dominio definitivo |
| Dominio definitivo, DNS y redirecciones de las URL antiguas | El sitio oficial sigue siendo amiac.org; esto es una vista previa | El Consejo Directivo apruebe el lanzamiento |
| Quitar `noindex` (meta y cabecera) o `meta.vistaPrevia` | Indexar la vista previa competiría con el sitio oficial | Lanzamiento en el dominio definitivo |
| Conectar el repo a Netlify para deploy continuo | Con `package.json` en la raíz, Netlify instalaría sharp y playwright en cada build | Se defina cómo omitir devDependencies en el build de Netlify |
| Contenido pendiente de AMIAC (correo, cifra 343, inaugurador del Simposio, "Arredonddo") | Son datos que decide AMIAC, no el constructor | AMIAC confirme los datos |
| Sección "¿Cómo ser parte?" | No hay texto ni proceso definido | AMIAC entregue el proceso de ingreso |
| Analítica, CSP y monitoreo de disponibilidad | Fuera del delta aprobado; la CSP exigiría quitar los `style=""` en línea | Lanzamiento en el dominio definitivo |
| **Interfaz congelada:** URLs de las 5 páginas y sus anclas (`#historia`, `#mision`, `#linea`, `#estatutos`, `#publicaciones`, `#directivo`, `#asesor`, `#directorio`, `#listado`, `#contacto`) | Hay enlaces externos y marcadores hacia ellas (§5 *Interfaces held constant*) | Nunca dentro de este cambio |
| **Interfaz congelada:** estructura de `window.AMIAC_DATA` (solo se añade `meta.webp`) | El importador y `site.js` dependen de ella | Nunca dentro de este cambio |
| **Interfaz congelada:** menú de 5 opciones, barra "Vista previa" y paleta marino/dorado | Son la identidad aprobada del rediseño | Nunca dentro de este cambio |
| **Interfaz congelada:** sin paso de build en Netlify; nada de la cuenta ni repos de Otium | Decisión del usuario | Nunca dentro de este cambio |

**El constructor no implementa nada de esta tabla**, aunque parezca una adición pequeña junto a un
paso vecino. Si un paso parece requerir un no-objetivo, es un defecto del blueprint: detente y
repórtalo en lugar de ampliar el alcance.

### Success metrics

| Metric | Target | How measured |
|---|---|---|
| Verificación estática | 11 grupos en OK al terminar el paso 11 | `node scripts/verificar.mjs todo` sale 0 |
| Prueba en navegador | 0 fallas en 5 páginas × 2 vistas + boletín, al terminar el paso 11 | `node scripts/probar-navegador.mjs --boletin` sale 0 |
| Peso publicado | `public/` < 100 MB | `du -sk public` |
| Publicación | 5 páginas 200 y formulario `boletin` registrado, al terminar el paso 14 | Verify del paso 14 |
| Suscripciones | al menos 1 suscripción real en el primer mes tras el anuncio | Netlify → Forms → `boletin` |

---

## 2. Tech Stack

**Runtime track: ts-node, solo para herramientas.** Esta tabla nombra decisiones, no versiones; cada
versión vive en §11.

| Layer | Choice | Why this, over what |
|---|---|---|
| Language / runtime | Sitio en HTML + CSS + JavaScript ES5; herramientas en Node (ESM, `.mjs`) | El sitio ya funciona sin build y la convención del repo es ES5; TypeScript o un bundler añadirían un paso de build que Netlify no debe correr |
| Framework | Ninguno; `site.js` con `h()` | Un framework (Astro, Next) reescribiría el sitio; el delta aprobado es terminarlo, no migrarlo |
| Styling | CSS propio con tokens en `:root` | Ya existe y es pequeño (16 KB); Tailwind exigiría build |
| Component layer | NOT APPLICABLE — no hay componentes; `site.js` dibuja con `h()` | — |
| Database | NOT APPLICABLE — el contenido es un archivo JS generado (`data.js`) | Un CMS o base de datos no se justifica para un contenido que cambia una vez al mes |
| ORM / data access | NOT APPLICABLE — `window.AMIAC_DATA` se lee directamente | — |
| Auth | NOT APPLICABLE — sitio público sin cuentas | — |
| Background work | NOT APPLICABLE — sin servidor | — |
| Payments | NOT APPLICABLE — no hay cobros | — |
| File storage | Archivos dentro de `public/` (fotos y PDF importados) | Copiarlos al repo elimina la dependencia de amiac.org y el riesgo de hotlink; los videos quedan fuera por peso |
| Email / notifications | Netlify Forms para el boletín | Viene con el hosting, no requiere backend ni clave; un servicio de listas (Mailchimp) añade cuenta y consentimiento que AMIAC no ha decidido |
| Hosting | Netlify, proyecto existente `amiac-rediseno`, deploy manual con netlify-cli por `npx` y `--no-build` | El proyecto ya existe; sin repo conectado no hay builds que instalen devDependencies |
| Package manager | npm | El track sugiere pnpm, pero el repo no tiene gestor y el usuario fijó npm; npm viene con Node y basta para cuatro devDependencies (§20.3) |
| Imágenes | sharp (devDependency) | Única opción madura en Node para AVIF y WebP; Squoosh CLI está abandonado |
| Fuentes | @fontsource/manrope y @fontsource/inter (devDependencies) | Woff2 latin ya subconjuntados y versionados; descargar de Google a mano no es reproducible |
| Prueba en navegador | playwright (librería) con el Chrome del sistema | Ya hay Chrome instalado; no se descargan navegadores ni se usa el runner de pruebas |

### Compatibility check

Revisado contra `knowledge/stack-compatibility.md`: ninguna combinación conocida como mala. La fila
aplicable es "Content / marketing → CDN-first host (Netlify)": salida estática, sin adaptador SSR. Las
herramientas corren en Node 24 (máquina 24.18.0) y todas aceptan esa versión: netlify-cli exige
`>=22.13.0`, sharp `>=20.9.0`, playwright `>=20`.

---

## 3. Directory Structure

```
amiac-web/
  .gitignore                    # origen 2: workspace/ (sobrescrito en el Bootstrap; original + test-results)
  .nvmrc                        # origen 2: "24"
  package.json                  # origen 2: devDependencies exactas, scripts verificar/servir/probar
  package-lock.json             # lo genera `npm install` en el Bootstrap (nombre fijo de npm); se versiona
  netlify.toml                  # existe; paso 8 lo reemplaza (cabeceras de caché)
  README.md                     # existe; paso 11 actualiza sus secciones de comandos
  PLAN.md                       # existe; paso 14 actualiza su sección Netlify
  CLAUDE.md                     # origen 2: instrucciones del proyecto para Claude Code
  AGENTS.md                     # origen 2: puente para otros agentes
  .claude/
    settings.json               # origen 2: permisos (allow / ask / deny)
    skills/actualizar-contenido/SKILL.md   # origen 2: importador → optimizador → verificar
    rules/estilos-y-js.md       # origen 2: convenciones de public/** (paths:)
  blueprints/amiac-terminar-sitio/         # este bundle; se versiona y se queda aquí
  scripts/
    importar-contenido.mjs      # existe; paso 9 solo lo ajusta si no lee el HTML real
    semilla.py                  # existe; sin cambios
    verificar.mjs               # origen 2: verificación estática por grupos (sale 0/1/2)
    servir.mjs                  # origen 2: servidor estático de public/ con POST / → 200
    probar-navegador.mjs        # origen 2: 5 páginas × 2 vistas en Chrome (+ --boletin)
    copiar-fuentes.mjs          # origen 1: paso 5
    optimizar-imagenes.mjs      # origen 1: paso 6 (--estaticas) y lo usa el paso 10 (--importadas)
  public/                       # lo que publica Netlify, tal cual
    index.html                  # existe; pasos 4, 5, 6, 7
    academia.html               # existe; pasos 4, 5, 6
    comunidad.html              # existe; pasos 4, 5, 6
    eventos.html                # existe; pasos 4, 5, 6
    aviso-privacidad.html       # existe; pasos 4, 5, 6
    assets/
      css/styles.css            # existe; pasos 1, 2, 4, 5, 6, 7
      js/site.js                # existe; pasos 3, 7, 10
      js/data.js                # existe; lo regeneran el importador (paso 9) y el optimizador (paso 10)
      fonts/                    # origen 1: paso 5 (seis woff2 copiados de @fontsource)
      img/logo.png              # existe; sin cambios
      img/mapa.jpg, emblema.png # existen; respaldo dentro de <picture>
      img/mapa-640.avif, mapa-640.webp, mapa.avif, mapa.webp            # origen 1: paso 6
      img/emblema-640.avif, emblema-640.webp, emblema.avif, emblema.webp # origen 1: paso 6
    img/                        # origen 1: paso 9 (fotos importadas: miembro/, presidentes/, eventos/, historia/); .webp hermanos en el paso 10
    uploads/                    # origen 1: paso 9 (PDF importados)
```

"Origen 1" = lo crea el paso indicado de §9 (aparece en su lista de archivos y en `files` de su tarea).
"Origen 2" = es un archivo real en `workspace/` y llega al repo con la copia del Bootstrap (§10). Las
rutas de `public/img/` y `public/uploads/` las elige el importador a partir de amiac.org; ningún paso
nombra un archivo concreto de esas carpetas.

### Delta

| Archivo | Cambio | Paso |
|---|---|---|
| `package.json`, `.nvmrc`, `.gitignore`, `CLAUDE.md`, `AGENTS.md`, `.claude/**`, `scripts/verificar.mjs`, `scripts/servir.mjs`, `scripts/probar-navegador.mjs` | nuevos (copia del Bootstrap; `.gitignore` reemplazado) | §10 |
| `package-lock.json` | nuevo (lo genera npm) | §10 |
| `public/assets/css/styles.css` | modificado | 1, 2, 4, 5, 6, 7 |
| `public/assets/js/site.js` | modificado | 3, 7, 10 |
| `public/*.html` (las 5) | modificados | 4, 5, 6 (y 7 solo `index.html`) |
| `scripts/copiar-fuentes.mjs`, `public/assets/fonts/*.woff2` | nuevos | 5 |
| `scripts/optimizar-imagenes.mjs`, `public/assets/img/*.avif`, `public/assets/img/*.webp` | nuevos | 6 |
| `netlify.toml` | reemplazado | 8 |
| `public/assets/js/data.js` | regenerado (nunca a mano) | 9, 10 |
| `public/img/**`, `public/uploads/**` | nuevos (importados) | 9, 10 |
| `scripts/importar-contenido.mjs` | modificado solo si sus `leer*()` no leen el HTML real | 9 |
| `README.md` | modificado | 11 |
| `PLAN.md` | modificado | 14 |
| Ningún archivo se borra | — | — |

**Boundary rules**
- `public/` no importa nada de fuera de `public/`: ningún `<script>` ni `<link>` externo (las fuentes de Google desaparecen en el paso 5). Los enlaces `href` a sitios externos (redes, amiac.org) sí se permiten.
- `public/assets/js/site.js` es un script clásico ES5 cargado con `<script defer>`; no usa `import`, `export` ni sintaxis posterior a ES5.
- `scripts/*.mjs` son ESM de Node con especificadores `node:` para módulos internos, nombre de paquete para dependencias (`sharp`, `playwright`) y rutas relativas con extensión (`./servir.mjs`). Esta convención está reconciliada con cada cargador en §19.6, *Resolution convention matrix*.
- `public/assets/js/data.js` solo lo escriben `importar-contenido.mjs` y `optimizar-imagenes.mjs --importadas`.
- `scripts/verificar.mjs`, `servir.mjs` y `probar-navegador.mjs` son el contrato de las verificaciones: ningún paso los edita.

---

## 4. Data Model

No hay base de datos. El modelo es el objeto `window.AMIAC_DATA` que define
`public/assets/js/data.js`, generado por `scripts/importar-contenido.mjs` con
`JSON.stringify(D, null, 1)` y el encabezado `/* Contenido del sitio. Lo genera scripts/importar-contenido.mjs; no editar a mano. */`.

### Entities

**meta** — configuración del sitio; un solo objeto.

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `mediaBase` | string | `"https://amiac.org/"` o `""` | prefijo de fotos y PDF; `""` cuando todo está copiado en `public/` |
| `vistaPrevia` | boolean | `true` en todo este cambio | muestra la barra "Vista previa del rediseño" |
| `sitioOficial` | string (URL) | — | enlace de la barra de vista previa |
| `actualizado` | string `AAAA-MM-DD` | lo escribe el importador | fecha de la última importación |
| `origen` | string | `"semilla"` o `"importador"` | `"importador"` tras el paso 9 |
| `contacto.email` | string | — | correo mostrado y usado en el mensaje de error del boletín |
| `redes` | objeto nombre → URL | — | botones de redes y columna del pie |
| `webp` | boolean | **nuevo**; ausente o `true`/`false` | lo escribe `optimizar-imagenes.mjs --importadas`; activa el `.webp` en `media()` |

**proximoEvento** — `titulo` (string), `fecha` (string libre, p. ej. "Próximamente"), `imagen` (ruta relativa o `""`).

**eventos[]** — sesiones y asambleas, de la más reciente a la más antigua.

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | string | `fecha-índice` | estable por importación |
| `titulo` | string | no vacío | — |
| `fecha` | string `AAAA-MM-DD` | — | — |
| `imagen` | string | ruta relativa `img/eventos/…` o `""` | cartel |
| `video` | string | URL absoluta a `https://amiac.org/multimediaEventos/…` o `""` | tras el paso 9 siempre absoluta |
| `youtube` | string | id de YouTube o `""` | — |
| `resenia` | string | — | texto con saltos de línea |
| `expositores[]` | `{ titulo, nombre, semblanza }` | — | — |
| `fotos[]` | string[] | rutas relativas `img/eventos/…` | galería |

**miembros[]** — `num` (entero, número de académico, único), `nombre`, `foto` (ruta relativa
`img/miembro/…`), `semblanza`. Ordenados por `num` descendente.

**consejos** — `directivo[]` con `{ periodo, integrantes[] }` e `asesor[]`; cada persona es
`{ nombre, cargo, foto, semblanza }`.

**presidencias[]** — `{ periodo, nombre }`. **documentos** — `{ estatutos[], publicaciones[] }`, cada
grupo `{ grupo, items[] }` con `{ titulo, url }` (`uploads/pdf/…`). **avisoPrivacidad[]** — párrafos.

### Relationships

No hay claves foráneas: es un documento. `eventos[].imagen`/`fotos[]`, `miembros[].foto`,
`consejos.*.foto` y `documentos.*.items[].url` apuntan a archivos bajo `public/` cuando
`meta.mediaBase === ""`. Borrar un archivo de `public/img/` deja una imagen rota; el grupo
`contenido` de `verificar.mjs` lo detecta. No hay borrado en cascada: el importador reescribe todo.

### Indexes

NOT APPLICABLE — no hay base de datos; `site.js` filtra y ordena en memoria (≈ 100 registros).

### Schema

Forma completa del objeto, en el mismo formato que escribe el importador (los valores son de muestra):

```js
/* Contenido del sitio. Lo genera scripts/importar-contenido.mjs; no editar a mano. */
window.AMIAC_DATA = {
 "meta": { "mediaBase": "", "vistaPrevia": true, "sitioOficial": "https://amiac.org/", "actualizado": "2026-11-30", "origen": "importador", "contacto": { "email": "contacto@amiac.org" }, "redes": { "Facebook": "https://www.facebook.com/AMIACoficial/" }, "webp": true },
 "proximoEvento": { "titulo": "Sesión mensual AMIAC", "fecha": "Próximamente", "imagen": "" },
 "eventos": [ { "id": "2026-09-24-0", "titulo": "Asamblea General Anual 2026", "fecha": "2026-09-24", "imagen": "img/eventos/038-0222.jpg", "video": "", "youtube": "", "resenia": "", "expositores": [], "fotos": [] } ],
 "miembros": [ { "num": 343, "nombre": "Nombre del académico", "foto": "img/miembro/numero/0343.jpg", "semblanza": "" } ],
 "consejos": { "directivo": [ { "periodo": "2023-2026", "integrantes": [ { "nombre": "", "cargo": "", "foto": "", "semblanza": "" } ] } ], "asesor": [] },
 "presidencias": [ { "periodo": "1976-1978", "nombre": "" } ],
 "documentos": { "estatutos": [ { "grupo": "", "items": [ { "titulo": "", "url": "uploads/pdf/…" } ] } ], "publicaciones": [] },
 "avisoPrivacidad": []
};
```

### Delta

Una sola clave nueva: `meta.webp` (boolean). La escribe `scripts/optimizar-imagenes.mjs --importadas`
reescribiendo solo esa clave con el mismo formato del importador. `site.js` la lee en `media()`. Todo
lo demás conserva su forma; el paso 9 cambia valores (`origen`, `mediaBase`, listas), no estructura.

### Migrations

NOT APPLICABLE — no hay esquema de base de datos. El "cambio de esquema" es `meta.webp`, compatible
hacia atrás: un `data.js` sin esa clave se comporta como hoy.

### Seed data

`data.js` actual (`meta.origen = "semilla"`, capturado el 2026-11-30, respaldo en
`scripts/semilla.py`) deja el sitio usable desde el primer arranque. El paso 9 lo reemplaza con
`node scripts/importar-contenido.mjs --descargar`.

---

## 5. API Design

No hay API propia. Las interfaces del cambio son las URLs públicas, una sola petición de escritura
(el envío del boletín a Netlify Forms) y los contratos de línea de comandos de los scripts.

### Conventions

- Base path: `/` en `https://amiac-rediseno.netlify.app` (local: `http://127.0.0.1:4173/` con `scripts/servir.mjs`).
- Response envelope: NOT APPLICABLE para páginas estáticas. El envío del boletín solo usa el código HTTP: 2xx = éxito, cualquier otro o error de red = fallo.
- Error codes: `200` página o envío aceptado; `404` archivo inexistente (Netlify y `servir.mjs`); `405` método no permitido (`servir.mjs`). Scripts: `verificar.mjs` 0 = todo OK, 1 = alguna FALLA, 2 = uso incorrecto; `probar-navegador.mjs` 0/1; `optimizar-imagenes.mjs` 0/1/2; `copiar-fuentes.mjs` 0/1.
- Validation: `<input type="email" required>` en el navegador; `contacto()` llama `checkValidity()` y `reportValidity()` antes de enviar. Netlify descarta envíos con `bot-field` lleno.
- Pagination: NOT APPLICABLE — el directorio pagina en el cliente de 24 en 24 (comportamiento existente).
- Idempotency: NOT APPLICABLE — cada envío del boletín crea una entrada en Netlify Forms.
- Rate limits: los de Netlify Forms en el plan gratuito (§16); no hay límite propio.

### Routes

| Method | Path | Description | Auth | Rate limit |
|---|---|---|---|---|
| GET | `/` (`/index.html`) | Inicio | público | CDN de Netlify |
| GET | `/academia.html` | La Academia | público | CDN |
| GET | `/comunidad.html` | Comunidad (acepta `?m=<num>`) | público | CDN |
| GET | `/eventos.html` | Eventos (acepta `?tema=` y `?q=`) | público | CDN |
| GET | `/aviso-privacidad.html` | Aviso de Privacidad | público | CDN |
| GET | `/assets/**`, `/img/**`, `/uploads/**` | recursos estáticos | público | CDN |
| POST | `/` | envío del boletín a Netlify Forms (`form-name=boletin`) | público, honeypot `bot-field` | límites de Netlify Forms |

### Critical endpoints — full detail

**`POST /` — suscripción al boletín**

- Request: `Content-Type: application/x-www-form-urlencoded`; cuerpo serializado desde `FormData` del
  formulario: `form-name=boletin&bot-field=&email=<correo>`.
- Validación: `email` obligatorio y con formato de correo (navegador); si no es válido no se envía nada
  y el navegador muestra su mensaje.
- Mientras viaja: el botón tiene `aria-busy="true"` y `disabled`.
- Respuesta 2xx: `#boletin-msg` con clase `nota nota-exito` y el texto
  "Listo: te enviaremos la invitación a la próxima sesión."; el formulario se reinicia.
- Cualquier otra respuesta o error de red: `#boletin-msg` con clase `nota nota-error` y
  "No pudimos registrar tu correo. Escríbenos a <correo de `meta.contacto.email`>."; el correo
  escrito se conserva.
- Siempre: el botón pierde `aria-busy` y vuelve a estar habilitado.
- Efecto: una entrada en Netlify → Forms → `boletin`. Local: `servir.mjs` responde 200 sin guardar nada.

### Delta

| Interfaz | Cambio |
|---|---|
| `POST /` | nueva (Netlify Forms) |
| Cabeceras `Cache-Control` | `/assets/*` (1 h) se sustituye por reglas por carpeta: fuentes e imágenes un año `immutable`; CSS y JS 1 h `must-revalidate` |
| `/assets/fonts/*.woff2`, `/assets/img/*.avif|webp`, `/img/**`, `/uploads/**` | nuevas rutas estáticas |
| CLI | nuevos `scripts/verificar.mjs`, `servir.mjs`, `probar-navegador.mjs`, `copiar-fuentes.mjs`, `optimizar-imagenes.mjs` con los códigos de salida de arriba |

### Interfaces held constant

| Interfaz | Se conserva así | Lo comprueba |
|---|---|---|
| URLs de las 5 páginas | mismos nombres de archivo en `public/` | `verificar.mjs html` |
| Anclas | `#historia #mision #linea #estatutos #publicaciones` (academia), `#directivo #asesor #directorio` (comunidad), `#listado` (eventos), `#contacto` (inicio) | no se tocan los `id` de esas secciones (ningún paso los edita) |
| Parámetros | `comunidad.html?m=`, `eventos.html?tema=` y `?q=` | código existente sin cambios |
| `window.AMIAC_DATA` | misma estructura; solo se añade `meta.webp` | `verificar.mjs html` y `contenido` |
| Menú de 5 opciones y barra "Vista previa" | `NAV` y `armazon()` sin cambios | `probar-navegador.mjs` (sin errores) |
| `noindex` | `<meta name="robots" content="noindex">` en las 5 páginas y `X-Robots-Tag: noindex` | `verificar.mjs html` y `cabeceras`; en vivo, pasos 13 y 14 |
| Paleta de marca | valores de `--marino`, `--acento` y los demás tokens originales | `verificar.mjs tokens` |
| Sin build en Netlify | `publish = "public"`, deploy con `--no-build` | `verificar.mjs cabeceras` |

Cada fila tiene su espejo en los no-objetivos de §1.

---

## 6. Frontend Architecture

### Routes

| Route | Page | Data source | Auth |
|---|---|---|---|
| `/` | Inicio (`data-page="inicio"`) | `window.AMIAC_DATA` (estático) | público |
| `/academia.html` | La Academia (`academia`) | estático + `data.js` | público |
| `/comunidad.html` | Comunidad (`comunidad`) | `data.js` | público |
| `/eventos.html` | Eventos (`eventos`) | `data.js` | público |
| `/aviso-privacidad.html` | Aviso de Privacidad (`aviso`) | `data.js` (`avisoPrivacidad`) o respaldo | público |

### Rendering strategy

Todo es estático: Netlify entrega el HTML tal cual y el navegador ejecuta, en orden y después de
analizar el documento, `assets/js/data.js` y `assets/js/site.js` (ambos `<script defer>`). `site.js`
dibuja encabezado, pie y el contenido de cada contenedor. No hay SSR ni revalidación. Caché: §12.

### Component hierarchy

```
index.html  (data-page="inicio")
  armazon(): .aviso-previa · header.cabecera (marca, menú) · footer.pie
  main
    #cifras ............... 4 .cifra                    (inicio)
    #eventos-recientes .... 4 tarjetaEvento()          (inicio)
    #temas ................ 6 a.tema                    (inicio)
    #miembros-recientes ... 6 a.tarjeta.persona + avatar()
    #pubs, #video-destacado, #redes
    form#boletin → contacto()
comunidad.html  (data-page="comunidad")
    #periodos (chips) → verPeriodo() → #directivo-lista
    #asesor-lista · #miembros + #ficha + #cuenta-m (búsqueda, orden, "Mostrar más")
eventos.html  (data-page="eventos")
    #ultimo-imagen/#ultimo-titulo/#ultimo-fecha · #filtro-anios · #filtro-temas · #eventos-lista · #cuenta-ev
    dialog (abrirEvento): cartel o video, reseña, expositores, galería
```

### State management

Estado local en cierres de cada función de página (`estado` en `comunidad()` y `eventos()`); sin
almacenamiento global ni `localStorage`. El único estado nuevo es transitorio: `aria-busy`/`disabled`
del botón del boletín mientras dura el XMLHttpRequest.

### Loading, empty, and error states

| Superficie | Cargando | Vacío | Error |
|---|---|---|---|
| Cada uno de los 24 contenedores dinámicos | esqueletos en el HTML (`aria-busy="true"`) hasta que `listo()` los retira | listas: mensajes `.vacio` existentes ("No hay académicos…", "No hay eventos…"); `#video-destacado`: "Aún no hay grabaciones disponibles."; sin eventos: `#ultimo-titulo` = "Aún no hay eventos registrados." y se oculta `#ultimo-btn` | si `site.js` falla, `listosTodos()` no corre y quedan esqueletos: `probar-navegador.mjs` lo detecta como `pageerror` |
| Avatares, carteles, galerías, `#ultimo-imagen`, fotos de historia | clase `cargando` (brillo) | — | se quita `cargando`; quedan iniciales o logo (galería y cartel: `hidden`) |
| `#aviso-texto` | esqueletos | sin texto importado: párrafo y botón al aviso oficial en amiac.org | — |
| Boletín | botón con `aria-busy="true"` y spinner | — | `.nota-error` con el correo de contacto |

---

## 7. Design System

Valores literales; los nombres de token son los del repo (en español). No hay modo oscuro: el sitio
no lo tiene y añadirlo no está en el delta aprobado (columna "Dark" = no aplica).

### Colors

| Token | Light | Dark | Usage |
|---|---|---|---|
| `--marino` | `#0a1e4a` | — | primario: botón primario, títulos, paneles oscuros |
| `--blanco` | `#ffffff` | — | texto sobre primario, superficies |
| `--fondo` | `#f4f6fb` | — | fondo de página |
| `--blanco` (superficie) | `#ffffff` | — | tarjetas, paneles, diálogos |
| `--borde` / `--borde-fuerte` | `#e1e7f2` / `#8794b3` | — | divisores / campos |
| `--texto` | `#0f1b33` | — | texto principal |
| `--texto-2` / `--tenue` | `#33415f` / `#4a5672` | — | texto secundario / notas |
| `--error` | `#b91c1c` | — | errores (fondo con texto blanco, borde de campo inválido) |
| `--exito` | `#15803d` | — | confirmaciones (fondo con texto blanco) |
| `--aviso` | `#b45309` | — | advertencias |
| `--azul` | `#1d4ed8` | — | enlaces, anillo de foco |
| `--acento` / `--acento-hover` | `#f2c230` / `#e0ad12` | — | dorado de marca; hover del botón acento |
| `--marino-2`, `--tinte`, `--claro` | `#16306b`, `#e8eefb`, `#c9d4ee` | — | variantes existentes |
| `--esqueleto-base` / `--esqueleto-brillo` | `#e8eefb` / `#f4f6fb` | — | brillo de carga |

**Contrast** (calculado con la fórmula WCAG 2.2 que usa `verificar.mjs tokens`): texto/blanco 17.14:1 ·
texto-2/blanco 10.18:1 · tenue/fondo 6.78:1 · blanco/marino 16.18:1 · marino/acento 9.66:1 ·
marino/acento-hover 7.83:1 · azul/blanco 6.70:1 · error/blanco 6.47:1 · **los tres más justos:**
exito/blanco 5.02:1, aviso/blanco 5.02:1 y azul/tinte 5.76:1. Texto `--exito` sobre `--tinte` da
4.31:1 y **no pasa**; por eso los mensajes del boletín (que viven en un panel `--tinte`) usan texto
blanco sobre `--exito`/`--error`.

### Typography

| Role | Family | Size / line-height | Weight | Tracking |
|---|---|---|---|---|
| Display (h1) | Manrope | `clamp(36px, 5vw, 60px)` / 1.1 | 800 | -0.02em |
| Heading (h2 / h3) | Manrope | `clamp(28px, 3.4vw, 40px)` / 1.1 · 20px / 1.25 | 800 | 0 |
| Body | Inter | 16px / 1.55 | 400 (500, 600 en etiquetas y botones) | 0 |
| Mono | NOT APPLICABLE — el sitio no muestra código | — | — | — |

**Font loading:** woff2 propios del subconjunto latin (de @fontsource) en `public/assets/fonts/`,
`@font-face` con `font-display: swap`, precarga de `inter-latin-400-normal.woff2` y
`manrope-latin-800-normal.woff2` con `crossorigin`. Respaldo: `system-ui, sans-serif`.

### Spacing, radius, elevation

- Espacio: base 4px — `--esp-1` 4 · `--esp-2` 8 · `--esp-3` 12 · `--esp-4` 16 · `--esp-5` 24 · `--esp-6` 32 · `--esp-7` 48 · `--esp-8` 64 px.
- Radio: botones y chips 999px; tarjetas `--radio` 24px; paneles 28px; esqueletos de línea 8px; avatares 50%.
- Sombras: `--sombra-1` `0 1px 2px rgba(10, 30, 74, 0.08)` (presionado) · `--sombra-2` `0 6px 16px rgba(10, 30, 74, 0.12)` (hover de tarjeta) · `--sombra-3` `0 12px 32px rgba(10, 30, 74, 0.16)` (tarjeta flotante de portada).
- Foco: `--anillo-foco` `0 0 0 2px var(--blanco), 0 0 0 4px var(--azul)` (anillo doble, visible sobre claro y sobre marino).
- Ancho máximo 1200px (`.contenedor`); cortes existentes 520px, 900px y 960px.

### Motion

| Interacción | Duración | Curva | Propiedades |
|---|---|---|---|
| hover de botón, tarjeta, campo | `--dur` 200ms | `--curva` `cubic-bezier(.2, .8, .2, 1)` | color de fondo, borde, sombra |
| active (presionar) | `--dur-rapida` 150ms | `--curva` | `transform: translateY(1px) scale(.98)` en botones; tarjetas vuelven a `translateY(0)` |
| hover de tarjeta | 150ms | `--curva` | `translateY(-2px)` + `--sombra-2` |
| entrada de imagen | 200ms | `--curva` | `opacity` 0 → 1 (`@keyframes aparecer`) |
| brillo de esqueleto | 1.4s lineal, infinito | — | `background-position` (`@keyframes brillo`) |
| spinner de botón ocupado | 700ms lineal, infinito | — | `rotate` (`@keyframes girar`) |

`@media (prefers-reduced-motion: reduce)` lleva toda animación y transición a 0.01ms con una sola
iteración, apaga brillo y fundido, y anula los `transform` de hover y active.

### Component style

Institucional y sobrio: superficies blancas sobre `--fondo`, paneles marino con detalles dorados,
esquinas muy redondeadas y bordes finos. Un componente nuevo pertenece si usa solo tokens de `:root`,
tiene los seis estados (hover, active, foco, deshabilitado, ocupado si aplica, inválido si es campo) y
no añade sombra más fuerte que `--sombra-2` fuera de la portada.

---

## 8. Authentication & Authorization

NOT APPLICABLE — el sitio es público y sin cuentas. Las únicas credenciales del cambio son las
sesiones de gh y de netlify-cli del mantenedor, en su máquina (§14).

---

## 9. BUILD ORDER

**Esta es la sección para la que existe el blueprint.** Cada paso es una sesión con sus cuatro campos
—**Do**, **Done when**, **Verify**, **Checkpoint**— y se ejecutan en ese orden.

### The rules of a step

1. **Una sesión por paso.** Ningún paso toca más de 5 entradas de archivo (un glob como `public/*.html`
   cuenta como una entrada: las 5 páginas reciben la misma edición mecánica) ni tiene más de 6 criterios.
2. **Cuatro campos siempre.** El **Checkpoint** es un bloque de shell literal:
   `git add -A && git commit -q -m "paso NN (E#-T#): resumen" && git tag -f paso-NN`. El nombre de la
   etiqueta es `paso-` + número de dos dígitos (convención del repo en español; §20.3). La etiqueta es
   el destino de rollback del paso siguiente y §20.1 cuenta que existan todas.
3. **Criterios observables** en forma EARS: **WHEN** `<disparador>` **THE SYSTEM SHALL** `<respuesta observable>`.
4. **"Se ve bien" está prohibido** como criterio: todo se decide con un código de salida.
5. **Verify es shell literal** desde la raíz del repo, con el resultado esperado en un comentario.
6. **Un paso no está hecho hasta que su Verify pasa y los de los pasos anteriores siguen pasando.**
7. **Rollback:** si un paso sale mal, `git reset --hard paso-<anterior>` y reintenta; nunca depures hacia adelante.
8. **Nunca te adelantes.** Si un paso se bloquea, detente y repórtalo.
9. **Ningún paso rompe el Verify de uno anterior.** Por eso el JavaScript que retira esqueletos (paso 3)
   va antes que el HTML con esqueletos (paso 4): con el orden inverso, el gate del navegador de los pasos
   1 y 2 quedaría en rojo entre ambos. Este proyecto no tiene variables de entorno (§10), así que no hay
   validación de entorno que degradar.
10. **Ningún número derivado sin contar.** Los gates afirman propiedades (cada grupo en OK, cero
    esqueletos vivos, cada medio en disco); los únicos números son umbrales que decidió el usuario
    (≥ 85 académicos, ≥ 20 eventos, pesos máximos, 100 MB) y la lista de 15 etiquetas `paso-00`…`paso-14` de §20.1.
11. **Cada Verify sale 0 cuando el paso está bien.** No hay ningún gate cuyo éxito sea un código distinto de 0.
12. **Cada verificación es posible en su medio:** HTML y CSS se revisan con análisis estático
    (`verificar.mjs`), el comportamiento con un navegador real (`probar-navegador.mjs`), la publicación
    con `curl` contra el sitio en vivo.
13. **El punto de entrada corre desde el paso 1:** `probar-navegador.mjs` levanta `servir.mjs` y abre las 5
    páginas en Chrome en el Verify del paso 1. El sitio publicado se ejercita en el mismo paso que lo
    crea (13), junto con las cabeceras de `netlify.toml` (paso 8), que solo se pueden observar en vivo.
14. **Ningún Verify depende de su propio Checkpoint.** Ningún Verify consulta el estado de git de su
    paso; las comprobaciones de archivos versionados están en §20.1, que corre al final.
15. **No hay archivos dorados ni salidas byte a byte escritas antes de su productor.** Las únicas
    comparaciones literales son contra valores de APIs externas (§19.6, *Byte-exact artifact reconciliation*).
16. **Ningún gate pasa por "cualquier código distinto de 0".** No hay `!` iniciales ni `test $? -ne 0`.

### One step, one unit — the counting rule

> **Un paso de §9 = una tarea de `tasks.json` = un bloque de tarea en un archivo de épica.**

Este blueprint tiene 14 pasos, 14 tareas y 2 épicas de 7 pasos cada una (con 10-14 pasos el número
legal de épicas es exactamente 2): `01-diseno-y-rendimiento` (pasos 1-7, `E1-T1`…`E1-T7`) y
`02-contenido-y-publicacion` (pasos 8-14, `E2-T1`…`E2-T7`).

### Step map

| # | Paso | Tarea | Depende de | Toca | Gate |
|---|---|---|---|---|---|
| 1 | Añadir tokens de diseño en :root | `E1-T1` | — | `public/assets/css/styles.css` | `node scripts/verificar.mjs html tokens` |
| 2 | Añadir estados de interacción en styles.css | `E1-T2` | 1 | `public/assets/css/styles.css` | `node scripts/verificar.mjs html tokens estados` |
| 3 | Preparar site.js para esqueletos y carga de imágenes | `E1-T3` | — | `public/assets/js/site.js` | `node --check public/assets/js/site.js` |
| 4 | Marcar esqueletos en las 5 páginas | `E1-T4` | 1, 3 | `public/assets/css/styles.css` `public/*.html` | `node scripts/verificar.mjs html esqueletos` |
| 5 | Servir fuentes propias en lugar de Google Fonts | `E1-T5` | — | `scripts/copiar-fuentes.mjs` `public/assets/fonts/*.woff2` `public/assets/css/styles.css` `public/*.html` | `node scripts/copiar-fuentes.mjs` |
| 6 | Optimizar imágenes estáticas y diferir scripts | `E1-T6` | 5 | `scripts/optimizar-imagenes.mjs` `public/assets/img/*.avif` `public/assets/img/*.webp` `public/*.html` `public/assets/css/styles.css` | `node scripts/optimizar-imagenes.mjs --estaticas` |
| 7 | Conectar el boletín a Netlify Forms | `E1-T7` | — | `public/index.html` `public/assets/js/site.js` `public/assets/css/styles.css` | `node --check public/assets/js/site.js` |
| 8 | Definir cabeceras de caché en netlify.toml | `E2-T1` | — | `netlify.toml` | `node scripts/verificar.mjs cabeceras` |
| 9 | Importar el contenido real de amiac.org | `E2-T2` | 6 | `public/assets/js/data.js` `public/img/**` `public/uploads/**` `scripts/importar-contenido.mjs` | `node scripts/verificar.mjs html contenido presupuesto` |
| 10 | Servir los medios importados en WebP | `E2-T3` | 9 | `public/img/**/*.webp` `public/assets/js/data.js` `public/assets/js/site.js` | `node scripts/optimizar-imagenes.mjs --importadas` |
| 11 | Revisión integral y README | `E2-T4` | 2, 4, 7, 8, 10 | `README.md` | `node scripts/verificar.mjs todo` |
| 12 | Crear el repo privado en GitHub (con aprobación) | `E2-T5` | 11 | GitHub/Netlify | `test "$(gh repo view Isacc-Cabrera/amiac-web --json visib…` |
| 13 | Publicar en Netlify (con aprobación) | `E2-T6` | 11 | GitHub/Netlify | `test "$(curl -s -o /dev/null -w '%{http_code}' https://am…` |
| 14 | Verificar el sitio en vivo y registrar la publicación | `E2-T7` | 13 | `PLAN.md` | `test "$(curl -s -o /dev/null -w '%{http_code}' https://am…` |

El Bootstrap de §10 crea la etiqueta `paso-00` (estado inicial), destino de rollback del paso 1.

**Puntos de aprobación humana:** pasos 12 (GitHub) y 13 (Netlify). En ambos, el constructor escribe la
pregunta indicada en el chat y no ejecuta nada que cambie una cuenta o un servicio remoto sin un sí
explícito. Sus criterios se deciden con comandos en esta máquina una vez concedido el permiso.

---

#### Paso 01 — Añadir tokens de diseño en :root

**Tarea:** `E1-T1` · **Depende de:** ninguno (solo el Bootstrap de §10) · **Checkpoint:** `paso-01`

**Objetivo:** `:root` conserva la marca y gana los tokens de estado, foco, elevación, espacio, movimiento y esqueleto, con contraste AA comprobado por script.

**Archivos:** `public/assets/css/styles.css`

**Do**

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

**Done when**

- [ ] WHEN `node scripts/verificar.mjs tokens` corre THE SYSTEM SHALL imprimir `OK tokens` y salir 0: todos los tokens originales de `:root` conservan su valor y existen `--acento-hover` #e0ad12, `--exito` #15803d, `--error` #b91c1c, `--aviso` #b45309, `--anillo-foco`, `--sombra-1` a `--sombra-3`, `--esp-1` a `--esp-8` (4 a 64px), `--dur-rapida` 150ms, `--dur` 200ms, `--curva` cubic-bezier(.2,.8,.2,1), `--esqueleto-base` #e8eefb y `--esqueleto-brillo` #f4f6fb.
- [ ] WHEN `node scripts/verificar.mjs tokens` calcula el contraste WCAG de texto/blanco, texto-2/blanco, tenue/fondo, blanco/marino, marino/acento, marino/acento-hover, azul/blanco, exito/blanco, error/blanco y aviso/blanco THE SYSTEM SHALL encontrar cada par en 4.5:1 o más.
- [ ] WHEN `node scripts/verificar.mjs html` corre THE SYSTEM SHALL salir 0: las 5 páginas conservan `lang="es-MX"`, `noindex`, su `data-page` y la carga de data.js antes que site.js.
- [ ] WHEN `node scripts/probar-navegador.mjs` corre THE SYSTEM SHALL servir `public/` en 127.0.0.1, abrir las 5 páginas en 375x812 y 1280x800 con el Chrome del sistema y salir 0 sin desborde horizontal ni errores de consola distintos de "Failed to load resource".
- [ ] WHEN `node --check public/assets/js/site.js` corre THE SYSTEM SHALL salir 0.

**Verify**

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

---

#### Paso 02 — Añadir estados de interacción en styles.css

**Tarea:** `E1-T2` · **Depende de:** paso 1 (`E1-T1`) · **Checkpoint:** `paso-02`

**Objetivo:** Botones, chips, tarjetas clicables y campos tienen hover, active, foco con anillo doble, deshabilitado, ocupado (spinner) e inválido, todo anulable con movimiento reducido.

**Archivos:** `public/assets/css/styles.css`

**Do**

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

**Done when**

- [ ] WHEN `node scripts/verificar.mjs estados` corre THE SYSTEM SHALL encontrar reglas para `.btn:active`, `.btn:disabled`, `.btn[aria-disabled="true"]`, `.btn[aria-busy="true"]` y su `::after` animado con `@keyframes girar` (rotate).
- [ ] WHEN `node scripts/verificar.mjs estados` revisa foco y tarjetas THE SYSTEM SHALL encontrar `:focus-visible` con `var(--anillo-foco)`, `a.tarjeta:hover`/`button.tarjeta:hover` con `transform`, `.btn-acento:hover` con `var(--acento-hover)` y una regla `:user-invalid`.
- [ ] WHEN `node scripts/verificar.mjs estados` revisa el movimiento THE SYSTEM SHALL encontrar un bloque `@media (prefers-reduced-motion: reduce)` que anula `animation` y `transition`, y ningún `filter: brightness` en `styles.css`.
- [ ] WHEN `node scripts/verificar.mjs html tokens estados` corre THE SYSTEM SHALL salir 0.
- [ ] WHEN `node scripts/probar-navegador.mjs` corre THE SYSTEM SHALL salir 0.

**Verify**

```bash
node scripts/verificar.mjs html tokens estados   # expect: tres líneas OK; exit 0
node scripts/probar-navegador.mjs                # expect: ninguna FALLA; exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 02 (E1-T2): estados de interacción" && git tag -f paso-02
# rollback si el paso 3 sale mal: git reset --hard paso-02
```

---

#### Paso 03 — Preparar site.js para esqueletos y carga de imágenes

**Tarea:** `E1-T3` · **Depende de:** ninguno (solo el Bootstrap de §10) · **Checkpoint:** `paso-03`

**Objetivo:** site.js retira esqueletos (`listo()`), marca cada contenedor con `aria-busy="false"` y carga imágenes con brillo y fundido, antes de que el HTML tenga esqueletos.

**Archivos:** `public/assets/js/site.js`

**Do**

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

**Done when**

- [ ] WHEN `node --check public/assets/js/site.js` corre THE SYSTEM SHALL salir 0.
- [ ] WHEN `node scripts/verificar.mjs html` corre THE SYSTEM SHALL salir 0, incluida la revisión ES5 de site.js (sin `=>`, acento grave, `let`/`const`, `class`, `...` ni `async`/`await`).
- [ ] WHEN `grep -q 'function listo(caja)' public/assets/js/site.js` y `grep -q 'listosTodos();' public/assets/js/site.js` corren THE SYSTEM SHALL salir 0: existe el ayudante que quita `[data-esqueleto]` y pone `aria-busy="false"`, y la red de seguridad corre al terminar cada página.
- [ ] WHEN `grep -q 'classList.add("cargando")' public/assets/js/site.js` corre THE SYSTEM SHALL salir 0: `conImagen()` marca la caja con `cargando` mientras la imagen carga.
- [ ] WHEN `node scripts/probar-navegador.mjs` corre THE SYSTEM SHALL salir 0 sin ningún `pageerror`.

**Verify**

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

---

#### Paso 04 — Marcar esqueletos en las 5 páginas

**Tarea:** `E1-T4` · **Depende de:** paso 1 (`E1-T1`), paso 3 (`E1-T3`) · **Checkpoint:** `paso-04`

**Objetivo:** Cada contenedor dinámico de las 5 páginas arranca con `aria-busy="true"` y esqueletos del tamaño de lo que reemplazan, con brillo animado y estático en movimiento reducido.

**Archivos:** `public/assets/css/styles.css`, `public/*.html`

**Do**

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

**Done when**

- [ ] WHEN `node scripts/verificar.mjs esqueletos` revisa `styles.css` THE SYSTEM SHALL encontrar `.esqueleto` con `animation` y `@keyframes brillo`, y las clases `.esqueleto-tarjeta`, `.esqueleto-avatar`, `.esqueleto-linea`, `.esqueleto-cifra` y `.cargando`.
- [ ] WHEN `node scripts/verificar.mjs esqueletos` revisa las páginas THE SYSTEM SHALL encontrar con `aria-busy="true"` y al menos un hijo `data-esqueleto` con `aria-hidden="true"` cada contenedor: index `#cifras #eventos-recientes #temas #miembros-recientes #pubs #video-destacado #redes`; academia `#linea-lista #estatutos-docs #publicaciones-docs`; comunidad `#periodos #directivo-lista #asesor-lista #miembros #ficha #cuenta-m`; eventos `#ultimo-imagen #ultimo-titulo #ultimo-fecha #filtro-anios #filtro-temas #eventos-lista #cuenta-ev`; aviso `#aviso-texto`.
- [ ] WHEN `node scripts/probar-navegador.mjs` carga cada página en 375x812 y 1280x800 y espera `networkidle` THE SYSTEM SHALL encontrar cero `[data-esqueleto]` y cero `[aria-busy="true"]` fuera de botones, y salir 0.
- [ ] WHEN `node scripts/verificar.mjs html` corre THE SYSTEM SHALL salir 0.

**Verify**

```bash
node scripts/verificar.mjs html esqueletos   # expect: OK html y OK esqueletos; exit 0
node scripts/probar-navegador.mjs            # expect: ninguna FALLA; exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 04 (E1-T4): esqueletos en HTML y CSS" && git tag -f paso-04
# rollback si el paso 5 sale mal: git reset --hard paso-04
```

---

#### Paso 05 — Servir fuentes propias en lugar de Google Fonts

**Tarea:** `E1-T5` · **Depende de:** ninguno (solo el Bootstrap de §10) · **Checkpoint:** `paso-05`

**Objetivo:** Manrope e Inter se sirven como woff2 propios con `font-display: swap` y precarga de los dos pesos críticos; ninguna página depende de Google Fonts.

**Archivos:** `scripts/copiar-fuentes.mjs`, `public/assets/fonts/*.woff2`, `public/assets/css/styles.css`, `public/*.html`

**Do**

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

**Done when**

- [ ] WHEN `node scripts/copiar-fuentes.mjs` corre después de `npm install` THE SYSTEM SHALL copiar a `public/assets/fonts/` manrope-latin-500/700/800-normal.woff2 e inter-latin-400/500/600-normal.woff2 y salir 0.
- [ ] WHEN `node scripts/verificar.mjs fuentes` corre THE SYSTEM SHALL salir 0: ninguna página ni `styles.css` menciona `fonts.googleapis.com` o `fonts.gstatic.com`, y cada woff2 tiene su `@font-face` con `font-display: swap`.
- [ ] WHEN `node scripts/verificar.mjs fuentes` revisa el `<head>` de las 5 páginas THE SYSTEM SHALL encontrar `<link rel="preload">` de `assets/fonts/inter-latin-400-normal.woff2` y `assets/fonts/manrope-latin-800-normal.woff2` con `as="font" type="font/woff2" crossorigin`.
- [ ] WHEN `node scripts/verificar.mjs html` corre THE SYSTEM SHALL salir 0 (todo `href` local, incluidas las precargas, existe en disco).
- [ ] WHEN `node scripts/probar-navegador.mjs` corre THE SYSTEM SHALL salir 0.

**Verify**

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

---

#### Paso 06 — Optimizar imágenes estáticas y diferir scripts

**Tarea:** `E1-T6` · **Depende de:** paso 5 (`E1-T5`) · **Checkpoint:** `paso-06`

**Objetivo:** mapa y emblema se sirven como AVIF/WebP en `<picture>` con el original de respaldo, y los dos scripts de cada página llevan `defer`.

**Archivos:** `scripts/optimizar-imagenes.mjs`, `public/assets/img/*.avif`, `public/assets/img/*.webp`, `public/*.html`, `public/assets/css/styles.css`

**Do**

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

**Done when**

- [ ] WHEN `node scripts/optimizar-imagenes.mjs --estaticas` corre THE SYSTEM SHALL escribir en `public/assets/img/` mapa-640.avif, mapa-640.webp, mapa.avif, mapa.webp, emblema-640.avif, emblema-640.webp, emblema.avif y emblema.webp, y salir 0.
- [ ] WHEN `node scripts/verificar.mjs imagenes` revisa index.html y eventos.html THE SYSTEM SHALL encontrar mapa y emblema dentro de `<picture>` con `<source type="image/avif">` y `<source type="image/webp">` (640 px y ancho original) y el `<img>` original con `width` y `height`; mapa con `fetchpriority="high"` y sin `loading`; emblema con `loading="lazy" decoding="async"`.
- [ ] WHEN `node scripts/verificar.mjs imagenes` revisa las 5 páginas THE SYSTEM SHALL encontrar `defer` en `<script src="assets/js/data.js">` y `<script src="assets/js/site.js">`, en ese orden.
- [ ] WHEN `node scripts/verificar.mjs presupuesto` corre THE SYSTEM SHALL salir 0: mapa.avif y emblema.avif ≤ 90 KB, cada woff2 ≤ 60 KB, styles.css y site.js ≤ 45 KB, data.js ≤ 300 KB.
- [ ] WHEN `node scripts/verificar.mjs html` y `node scripts/probar-navegador.mjs` corren THE SYSTEM SHALL salir 0 (cada entrada de `srcset` existe en disco).

**Verify**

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

---

#### Paso 07 — Conectar el boletín a Netlify Forms

**Tarea:** `E1-T7` · **Depende de:** ninguno (solo el Bootstrap de §10) · **Checkpoint:** `paso-07`

**Objetivo:** El formulario del boletín vive en el HTML estático con los atributos de Netlify Forms y site.js lo envía por XMLHttpRequest con estado ocupado, éxito y error.

**Archivos:** `public/index.html`, `public/assets/js/site.js`, `public/assets/css/styles.css`

**Do**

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

**Done when**

- [ ] WHEN `node scripts/verificar.mjs boletin` corre THE SYSTEM SHALL salir 0: index.html tiene `<form id="boletin" name="boletin" method="POST" data-netlify="true" netlify-honeypot="bot-field">` con `<input type="hidden" name="form-name" value="boletin">`, un campo `bot-field` y `#bol` con `name="email" type="email"`; site.js usa `XMLHttpRequest`, `aria-busy`, `nota-exito` y `nota-error`; styles.css define `.nota-exito` y `.nota-error`.
- [ ] WHEN `node scripts/probar-navegador.mjs --boletin` envía `prueba@ejemplo.com` y el POST local a `/` tarda 300 ms THE SYSTEM SHALL mostrar `aria-busy="true"` en el botón de envío mientras dura la petición.
- [ ] WHEN ese POST responde 200 THE SYSTEM SHALL poner texto y la clase `nota-exito` en `#boletin-msg`, vaciar `#bol` y dejar el botón sin `aria-busy="true"` y habilitado.
- [ ] WHEN ese POST responde 500 THE SYSTEM SHALL poner la clase `nota-error` en `#boletin-msg` con un texto que incluye el correo de `meta.contacto.email` y dejar el botón habilitado.
- [ ] WHEN `node --check public/assets/js/site.js` y `node scripts/verificar.mjs html` corren THE SYSTEM SHALL salir 0.

**Verify**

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

---

#### Paso 08 — Definir cabeceras de caché en netlify.toml

**Tarea:** `E2-T1` · **Depende de:** ninguno (solo el Bootstrap de §10) · **Checkpoint:** `paso-08`

**Objetivo:** netlify.toml conserva publish, noindex y las cabeceras de seguridad, y declara caché inmutable para fuentes e imágenes y de una hora para CSS y JS.

**Archivos:** `netlify.toml`

**Do**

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

**Done when**

- [ ] WHEN `node scripts/verificar.mjs cabeceras` corre THE SYSTEM SHALL encontrar `publish = "public"` y el bloque `/*` con `X-Robots-Tag = "noindex"`, `X-Content-Type-Options = "nosniff"` y `Referrer-Policy = "strict-origin-when-cross-origin"`.
- [ ] WHEN `node scripts/verificar.mjs cabeceras` revisa la caché THE SYSTEM SHALL encontrar `Cache-Control = "public, max-age=31536000, immutable"` en `/assets/fonts/*`, `/assets/img/*` y `/img/*`, y `Cache-Control = "public, max-age=3600, must-revalidate"` en `/assets/css/*` y `/assets/js/*`.
- [ ] WHEN `node scripts/verificar.mjs cabeceras` busca reglas amplias THE SYSTEM SHALL no encontrar ningún bloque `/assets/*` con `Cache-Control`, porque Netlify combina los valores de todas las reglas que coinciden.

**Verify**

```bash
node scripts/verificar.mjs cabeceras   # expect: OK cabeceras; exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 08 (E2-T1): cabeceras de caché" && git tag -f paso-08
# rollback si el paso 9 sale mal: git reset --hard paso-08
```

---

#### Paso 09 — Importar el contenido real de amiac.org

**Tarea:** `E2-T2` · **Depende de:** paso 6 (`E1-T6`) · **Checkpoint:** `paso-09`

**Objetivo:** data.js tiene el contenido real de amiac.org y todas las fotos y PDF viven en `public/`, sin depender de amiac.org salvo los videos.

**Archivos:** `public/assets/js/data.js`, `public/img/**`, `public/uploads/**`, `scripts/importar-contenido.mjs`

**Do**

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

**Done when**

- [ ] WHEN `node scripts/verificar.mjs contenido` corre después de `node scripts/importar-contenido.mjs --descargar` THE SYSTEM SHALL salir 0: `meta.origen` es "importador", hay al menos 85 académicos en `miembros` y al menos 20 `eventos`, y `meta.mediaBase` es "".
- [ ] WHEN `node scripts/verificar.mjs contenido` revisa los medios THE SYSTEM SHALL encontrar bajo `public/` cada ruta relativa de foto, cartel, galería y documento de data.js y cada `data-media` de las páginas.
- [ ] WHEN `node scripts/verificar.mjs html presupuesto` corre THE SYSTEM SHALL salir 0 (data.js conserva su encabezado "no editar a mano" y pesa ≤ 300 KB).
- [ ] WHEN `node scripts/probar-navegador.mjs` corre con toda petición fuera de 127.0.0.1 bloqueada THE SYSTEM SHALL salir 0.

**Verify**

```bash
node scripts/verificar.mjs html contenido presupuesto   # expect: tres líneas OK; exit 0
node scripts/probar-navegador.mjs                       # expect: ninguna FALLA; exit 0
```

**Checkpoint**

```bash
git add -A && git commit -q -m "paso 09 (E2-T2): contenido importado de amiac.org" && git tag -f paso-09
# rollback si el paso 10 sale mal: git reset --hard paso-09
```

---

#### Paso 10 — Servir los medios importados en WebP

**Tarea:** `E2-T3` · **Depende de:** paso 9 (`E2-T2`) · **Checkpoint:** `paso-10`

**Objetivo:** Cada foto importada tiene su `.webp` y `media()` lo pide cuando `meta.webp` es `true`.

**Archivos:** `public/img/**/*.webp`, `public/assets/js/data.js`, `public/assets/js/site.js`

**Do**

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

**Done when**

- [ ] WHEN `node scripts/optimizar-imagenes.mjs --importadas` corre THE SYSTEM SHALL dejar un `.webp` hermano (máx. 800 px de ancho, calidad 78) de cada .jpg/.jpeg/.png bajo `public/img/`, escribir `meta.webp = true` en data.js y salir 0.
- [ ] WHEN `node scripts/verificar.mjs medios` corre THE SYSTEM SHALL salir 0: `meta.webp` es `true` y cada .jpg/.jpeg/.png bajo `public/img/` tiene su `.webp`.
- [ ] WHEN `node scripts/verificar.mjs presupuesto` corre THE SYSTEM SHALL salir 0 con cada `.webp` bajo `public/img/` ≤ 150 KB.
- [ ] WHEN `node scripts/probar-navegador.mjs` carga las páginas con `meta.webp` en `true` THE SYSTEM SHALL encontrar que toda `<img>` cuya ruta empieza por `img/` termina en `.webp`, y salir 0.
- [ ] WHEN `node --check public/assets/js/site.js` y `node scripts/verificar.mjs html` corren THE SYSTEM SHALL salir 0.

**Verify**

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

---

#### Paso 11 — Revisión integral y README

**Tarea:** `E2-T4` · **Depende de:** paso 2 (`E1-T2`), paso 4 (`E1-T4`), paso 7 (`E1-T7`), paso 8 (`E2-T1`), paso 10 (`E2-T3`) · **Checkpoint:** `paso-11`

**Objetivo:** Todo el sitio pasa la verificación completa y la prueba en navegador con boletín, pesa menos de 100 MB y el README documenta los comandos nuevos.

**Archivos:** `README.md`

**Do**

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

**Done when**

- [ ] WHEN `node scripts/verificar.mjs todo` corre THE SYSTEM SHALL imprimir `OK` para html, tokens, estados, esqueletos, fuentes, imagenes, boletin, cabeceras, contenido, medios y presupuesto, y salir 0.
- [ ] WHEN `node scripts/probar-navegador.mjs --boletin` corre THE SYSTEM SHALL salir 0.
- [ ] WHEN `du -sk public` corre THE SYSTEM SHALL reportar menos de 130000 KB.
- [ ] WHEN `grep` busca `npm run verificar`, `npm run probar` y `optimizar-imagenes.mjs --importadas` en README.md THE SYSTEM SHALL encontrar los tres.
- [ ] WHEN `node --check public/assets/js/site.js` corre THE SYSTEM SHALL salir 0.

**Verify**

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

---

#### Paso 12 — Crear el repo privado en GitHub (con aprobación)

**Tarea:** `E2-T5` · **Depende de:** paso 11 (`E2-T4`) · **Checkpoint:** `paso-12`

**Objetivo:** El código y las etiquetas paso-00 a paso-11 están en el repo privado `Isacc-Cabrera/amiac-web`, y la cuenta activa de gh vuelve a ser `isacc-otium`.

**Archivos:** ninguno (la tarea actúa sobre GitHub/Netlify; el commit del Checkpoint es vacío)

**Do**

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

**Done when**

- [ ] WHEN `gh repo view Isacc-Cabrera/amiac-web --json visibility -q .visibility` corre con la cuenta `Isacc-Cabrera` activa THE SYSTEM SHALL imprimir `PRIVATE`.
- [ ] WHEN `git ls-remote origin refs/heads/main` corre THE SYSTEM SHALL devolver el mismo hash que `git rev-parse main`.
- [ ] WHEN `git ls-remote --tags origin paso-11` corre THE SYSTEM SHALL devolver una línea (las etiquetas paso-00 a paso-11 están en GitHub).
- [ ] WHEN `git remote get-url origin` corre THE SYSTEM SHALL imprimir una URL que contiene `Isacc-Cabrera/amiac-web`.
- [ ] WHEN el bloque Checkpoint termina THE SYSTEM SHALL dejar `isacc-otium` como cuenta activa de gh, comprobado con `gh auth status --active -h github.com`.

**Verify**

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

---

#### Paso 13 — Publicar en Netlify (con aprobación)

**Tarea:** `E2-T6` · **Depende de:** paso 11 (`E2-T4`) · **Checkpoint:** `paso-13`

**Objetivo:** `public/` está publicado en producción en https://amiac-rediseno.netlify.app con las cabeceras de netlify.toml activas.

**Archivos:** ninguno (la tarea actúa sobre GitHub/Netlify; el commit del Checkpoint es vacío)

**Do**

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

**Done when**

- [ ] WHEN `curl` pide https://amiac-rediseno.netlify.app/ THE SYSTEM SHALL responder 200.
- [ ] WHEN `curl -sI` pide https://amiac-rediseno.netlify.app/ THE SYSTEM SHALL incluir la cabecera `x-robots-tag: noindex`.
- [ ] WHEN `curl` pide https://amiac-rediseno.netlify.app/assets/fonts/inter-latin-400-normal.woff2 THE SYSTEM SHALL responder 200 con un `cache-control` que contiene `max-age=31536000, immutable` y no contiene `3600`.

**Verify**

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

---

#### Paso 14 — Verificar el sitio en vivo y registrar la publicación

**Tarea:** `E2-T7` · **Depende de:** paso 13 (`E2-T6`) · **Checkpoint:** `paso-14`

**Objetivo:** Las 5 páginas, el formulario registrado y las cabeceras están comprobados en producción y PLAN.md lo deja escrito.

**Archivos:** `PLAN.md`

**Do**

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

**Done when**

- [ ] WHEN `curl` pide `/`, `/academia.html`, `/comunidad.html`, `/eventos.html` y `/aviso-privacidad.html` en https://amiac-rediseno.netlify.app THE SYSTEM SHALL responder 200 a cada una.
- [ ] WHEN `curl -s` descarga https://amiac-rediseno.netlify.app/ THE SYSTEM SHALL devolver HTML que contiene `form-name`.
- [ ] WHEN `npx --yes netlify-cli@27.22.0 api listSiteForms --data '{"site_id":"ff6ef1e8-1a63-49e1-99bd-94099e3534ae"}'` corre THE SYSTEM SHALL imprimir JSON que contiene `"boletin"`.
- [ ] WHEN `curl -sI` pide https://amiac-rediseno.netlify.app/assets/css/styles.css THE SYSTEM SHALL incluir un `cache-control` con `max-age=3600, must-revalidate`.
- [ ] WHEN `grep -qF '(paso 14 del' PLAN.md` corre THE SYSTEM SHALL salir 0: PLAN.md registra la publicación, el formulario y lo pendiente para el lanzamiento.

**Verify**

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

---

### 9.1 Parity and cutover

NOT APPLICABLE — no es una migración: no se reemplaza un sistema en marcha. El sitio oficial sigue
siendo amiac.org, que este cambio no toca, y la vista previa en Netlify no tiene ningún deploy previo.
El cambio de dominio, que sí sería un corte, es un no-objetivo de §1 y vive en la lista de lanzamiento de §12.

---

## 10. Environment Setup

### Prerequisites

| Tool | Version | Check |
|---|---|---|
| Node.js | ≥ 22.13 (máquina: 24.18.0; `.nvmrc` = 24) | `node --version` |
| npm | el que trae Node | `npm --version` |
| Git (Git Bash en Windows) | cualquiera con `git init -b` (≥ 2.28) | `git --version` |
| GitHub CLI con la cuenta `Isacc-Cabrera` ya autenticada | cualquiera con `gh auth switch` | `gh auth status` |
| Google Chrome instalado | el del sistema (Playwright lo usa con `channel: "chrome"`) | `node -e "require('fs').existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') || process.exit(1)"` |
| curl | el de Git Bash | `curl --version` |
| Red hacia amiac.org, registry.npmjs.org, github.com y netlify.com | — | se necesita en Bootstrap y en los pasos 9, 12, 13 y 14 |

### Accounts to create first

Ninguna cuenta nueva. Ya existen: GitHub `Isacc-Cabrera` (autenticada en gh; la activa es
`isacc-otium` y no se usa) y Netlify, equipo `cabrera-angel-isacc`, proyecto `amiac-rediseno`
(https://app.netlify.com/projects/amiac-rediseno), que se necesita en el paso 13. Si netlify-cli no
tiene sesión, el usuario ejecuta él mismo `npx --yes netlify-cli@27.22.0 login`.

### Environment variables

| Variable | Purpose | Where to get it | Required by step | Secret? |
|---|---|---|---|---|
| `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` | Evita que `npm install`/`npm ci` descargue navegadores de Playwright; se usa el Chrome del sistema. Valor literal `1`, puesto como prefijo en la misma línea del comando | literal en el comando | §10 Bootstrap y §20.1 | no |

No hay más variables y no hay `.env` ni `.env.example`: el sitio es estático y las herramientas no
leen el entorno. Las credenciales de gh y de netlify-cli viven en sus propios almacenes (llavero de
Windows / configuración de netlify-cli), nunca en el repo. Ningún script ni configuración de este
blueprint lee variables de entorno, así que no hace falta ningún mecanismo de carga (§19.6).

### Files that must be committed

| File | Why it is committed | Ignore-file exception line |
|---|---|---|
| `package.json`, `package-lock.json` | reproducir las devDependencies exactas | — no coincide con ningún patrón |
| `.nvmrc`, `.gitignore`, `netlify.toml` | runtime, reglas de git y de Netlify | — no coincide con ningún patrón |
| `CLAUDE.md`, `AGENTS.md`, `.claude/settings.json`, `.claude/skills/actualizar-contenido/SKILL.md`, `.claude/rules/estilos-y-js.md` | configuración de agentes | — no coincide (`.gitignore` no excluye `.claude/`) |
| `scripts/*.mjs` | herramientas y verificaciones | — no coincide con ningún patrón |
| `public/**` (incluidos `assets/fonts/*.woff2`, `assets/img/*.avif|webp`, `img/**`, `uploads/**`) | es lo que se publica | — no coincide con ningún patrón |
| `blueprints/amiac-terminar-sitio/**` | el plan de construcción; `/architect-next` lo lee desde aquí | — no coincide con ningún patrón |

El `.gitignore` que queda en disco tiene exactamente `.netlify`, `node_modules`, `.DS_Store`,
`Thumbs.db` y `test-results`; ninguno coincide con un archivo de la tabla, así que no hace falta
ninguna línea de excepción. El `.gitignore` está en su lugar **antes** del primer commit (segunda
línea del Bootstrap).

### Bootstrap

Se ejecuta una vez, desde la raíz del repo, en Git Bash, antes del paso 1. Es seguro correrlo dos
veces seguidas: cada línea sale 0 en la segunda corrida y no revierte nada.

```bash
# El orden importa: copia del workspace (trae .gitignore, package.json, scripts y configuración de agentes)
# → .gitignore definitivo → repositorio → identidad → instalación → primer commit → etiqueta paso-00 → verificación.
cp -Rn blueprints/amiac-terminar-sitio/workspace/. . || true   # -n: nunca pisa un archivo existente (package.json, package-lock.json, scripts, CLAUDE.md); re-ejecutar el Bootstrap no revierte nada. GNU cp sale 0 al omitir, BSD/macOS sale 1: omitir es el resultado buscado, por eso "|| true"
cp blueprints/amiac-terminar-sitio/workspace/.gitignore .gitignore   # este sí se sobrescribe: contiene las 4 líneas del .gitignore original + test-results y ningún paso lo edita; queda listo antes del primer commit
test -d .git || git init -b main                                     # idempotente: no reinicializa un repo existente
git config user.name "Isacc Cabrera"
git config user.email "255291757+Isacc-Cabrera@users.noreply.github.com"
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install                       # devDependencies exactas de package.json; no descarga navegadores
git rev-parse --verify HEAD >/dev/null 2>&1 || { git add -A && git commit -q -m "Estado inicial del sitio AMIAC antes de terminarlo"; }   # primer commit solo si no hay ninguno
git rev-parse -q --verify refs/tags/paso-00 >/dev/null || git tag paso-00                                                                 # no mueve la etiqueta si ya existe
node scripts/verificar.mjs html                                      # expect: OK html; exit 0
```

Archivos que la copia nunca sobrescribe una vez que existen: `package.json`, `package-lock.json`,
`.nvmrc`, `CLAUDE.md`, `AGENTS.md`, `.claude/**` y `scripts/*.mjs`. El repo no tiene hoy
`CLAUDE.md` ni `AGENTS.md`; si existieran, `cp -Rn` los dejaría intactos y habría que **fusionar** a mano
el contenido de `workspace/CLAUDE.md` y `workspace/AGENTS.md` en ellos.

---

## 11. Dependencies

Procedencia: informe de versiones del usuario (`npm view` contra https://registry.npmjs.org) del
2026-11-30, que es la autoridad para este blueprint. Ninguna versión se escribió de memoria ni de la
caché del track. Todas son estables (ninguna prerelease).

### Runtime

| Package | Version | Source (registry URL or track file) | Checked | Installed by | Purpose |
|---|---|---|---|---|---|
| (ninguno) | — | — | 2026-11-30 | — | El sitio publicado no carga ningún paquete: HTML, CSS y JS propios. |

### Development

| Package | Version | Source (registry URL or track file) | Checked | Installed by | Purpose |
|---|---|---|---|---|---|
| Node.js | ≥ 22.13 (`.nvmrc` 24; `engines` `>=22.13`) | https://www.npmjs.com/package/netlify-cli (engines `>=22.13.0`) | 2026-11-30 | prerequisito de §10 (lo instala el desarrollador) | runtime de las herramientas |
| sharp | 0.35.6 | https://www.npmjs.com/package/sharp | 2026-11-30 | §10 Bootstrap — `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install` (devDependency exacta en `package.json`) | AVIF/WebP en `scripts/optimizar-imagenes.mjs` (pasos 6 y 10); trae binario nativo por plataforma |
| @fontsource/manrope | 5.3.0 | https://www.npmjs.com/package/@fontsource/manrope | 2026-11-30 | §10 Bootstrap — `npm install` | origen de `manrope-latin-{500,700,800}-normal.woff2` (paso 5) |
| @fontsource/inter | 5.3.0 | https://www.npmjs.com/package/@fontsource/inter | 2026-11-30 | §10 Bootstrap — `npm install` | origen de `inter-latin-{400,500,600}-normal.woff2` (paso 5) |
| playwright | 1.65.1 | https://www.npmjs.com/package/playwright | 2026-11-30 | §10 Bootstrap — `npm install` | `scripts/probar-navegador.mjs` con `channel: "chrome"`; no se descargan navegadores |
| netlify-cli | 27.22.0 | https://www.npmjs.com/package/netlify-cli | 2026-11-30 | no se instala: `npx --yes netlify-cli@27.22.0` lo descarga bajo demanda en los pasos 13 y 14 y en §20.1 | `status`, `deploy --prod --no-build --dir --site --message`, `api listSiteForms` (verificados por el usuario) |
| Google Chrome | el del sistema | instalado en la máquina | 2026-11-30 | prerequisito de §10 | navegador de `probar-navegador.mjs` |

### Deliberately not used

| Rejected | Instead | Why |
|---|---|---|
| Descarga de navegadores de Playwright | Chrome del sistema (`channel: "chrome"`) | Ya está instalado; evita ~150 MB por navegador. Plan B en §20.2 |
| `@playwright/test` | `playwright` como librería + `scripts/probar-navegador.mjs` | Un runner y su configuración no aportan nada a 10 páginas y un formulario |
| Un linter/formatter (ESLint, Biome, Prettier) | `node --check` + revisión ES5 en `verificar.mjs html` | El repo no tiene y la convención ES5 se revisa con 6 patrones; un linter añadiría configuración que el sitio no necesita (§20.3) |
| netlify-cli como devDependency | `npx --yes netlify-cli@27.22.0` | Es pesado y solo se usa al publicar; fijar la versión en el comando basta |
| Google Fonts | @fontsource copiado a `public/assets/fonts/` | Bloqueaba el render y dependía de un tercero |
| Cualquier framework o bundler | HTML/CSS/JS existentes | Fuera del delta aprobado; obligaría a un build en Netlify |

---

## 12. Deployment Strategy

### Hosting

Netlify, proyecto existente `amiac-rediseno` (id `ff6ef1e8-1a63-49e1-99bd-94099e3534ae`, equipo
`cabrera-angel-isacc`), plan gratuito. Sin comando de build; directorio publicado `public`
(`netlify.toml`). Deploy manual desde la máquina del mantenedor:

```bash
npx --yes netlify-cli@27.22.0 deploy --prod --no-build --dir public --site ff6ef1e8-1a63-49e1-99bd-94099e3534ae --message "AMIAC: sitio terminado (paso 13)"
```

Netlify Forms requiere **Form detection** activado en el panel del proyecto (paso 13 lo pide al usuario).

### Environments

| Environment | Branch | URL | Database | Third-party mode |
|---|---|---|---|---|
| Local | — | http://127.0.0.1:4173/ (`node scripts/servir.mjs`) | ninguna | `POST /` simulado (200) |
| Preview | NOT APPLICABLE — sin repo conectado no hay deploys de rama | — | — | — |
| Production (vista previa pública con `noindex`) | `main` (manual) | https://amiac-rediseno.netlify.app | ninguna | Netlify Forms real |

### CI/CD

No hay CI: el repo no se conecta a Netlify (no-objetivo) y no hay GitHub Actions. El "pipeline" es
local y es el mismo gate de §20.1, en este orden: `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci` →
`node scripts/verificar.mjs todo` → `node --check public/assets/js/site.js` →
`node scripts/probar-navegador.mjs --boletin` → deploy (con permiso) → comprobaciones en vivo del paso 14.

### Release and rollback

- **Código:** cada paso deja la etiqueta `paso-NN`. `git reset --hard paso-NN` regresa al estado de ese
  paso (paso-00 = sitio original con el workspace copiado). Tarda segundos.
- **Sitio publicado:** Netlify conserva cada deploy. Rollback inmediato desde el panel (Deploys → el
  deploy anterior → "Publish deploy"), o por CLI con el id del deploy anterior que lista
  `npx --yes netlify-cli@27.22.0 api listSiteDeploys --data '{"site_id":"ff6ef1e8-1a63-49e1-99bd-94099e3534ae"}'`:
  `npx --yes netlify-cli@27.22.0 api restoreSiteDeploy --data "{\"site_id\":\"ff6ef1e8-1a63-49e1-99bd-94099e3534ae\",\"deploy_id\":\"$DEPLOY_ID\"}"`
  con `DEPLOY_ID` igual al id elegido. Tarda menos de un minuto. En el primer deploy no hay anterior: el
  rollback es volver a publicar desde la etiqueta deseada.
- **Repo:** GitHub conserva el historial; si hay que deshacer, se publica un commit nuevo, nunca `push --force` (está en `deny`).
- No hay migraciones.

### Domain, DNS, TLS

NOT APPLICABLE en este cambio: se usa el subdominio `amiac-rediseno.netlify.app` con el TLS de Netlify.

### Lista de lanzamiento posterior (no es parte del build order)

Se hace una vez, fuera de §9, cuando el Consejo Directivo apruebe:

1. Quitar `meta.vistaPrevia` (desde el importador) y el `noindex` (meta de las 5 páginas y `X-Robots-Tag` en `netlify.toml`).
2. Redirecciones de las URL antiguas de amiac.org (`historia-amiac.html`, `eventos.php` y las demás) en `netlify.toml`.
3. Conectar el repo a Netlify para deploy continuo, después de decidir cómo evitar la instalación de devDependencies en el build.
4. Confirmar con AMIAC los datos pendientes (correo, cifra 343, inaugurador del Simposio, "Arredonddo") y el texto del Aviso de Privacidad aplicable al boletín.
5. Mover los videos de amiac.org a un alojamiento propio.
6. Dominio definitivo, DNS y certificado.

---

## 13. Testing Strategy

| Layer | Framework | What it covers | Where | Runs |
|---|---|---|---|---|
| Estático | `scripts/verificar.mjs` (Node, sin dependencias) | estructura de las páginas, referencias locales, ES5, tokens y contraste, estados, esqueletos, fuentes, picture/defer, boletín, cabeceras, contenido, medios, pesos | `scripts/verificar.mjs` | en cada paso (grupos del paso) y en §20.1 (`todo`) |
| Sintaxis | `node --check` | que `site.js` analiza | — | pasos 1, 3, 7, 10, 11 y §20.1 |
| Navegador (E2E) | Playwright 1.65.1 + Chrome del sistema | 5 páginas × 375x812 y 1280x800: sin esqueletos vivos, sin `aria-busy` fuera de botones, sin desborde, sin errores de consola, `.webp` cuando `meta.webp`; boletín con éxito y error | `scripts/probar-navegador.mjs` | en casi todos los pasos y en §20.1 |
| En vivo | `curl` + `netlify-cli api` | estados 200, cabeceras, formulario registrado | Verify de los pasos 13 y 14 | tras publicar |

### Critical flows to cover E2E

1. Suscripción al boletín: ocupado → éxito (200) y ocupado → error (500) con el correo de contacto (`--boletin`).
2. Carga de cada página sin esqueletos ni `aria-busy` residuales y sin desborde en móvil.
3. Con `meta.webp = true`, cada foto de `img/` se pide en `.webp` y carga desde el propio sitio.

### Test data

No hay base de datos. La prueba usa el `data.js` en disco y bloquea toda petición fuera de 127.0.0.1,
así que es determinista y no depende de la red: antes del paso 9 las fotos (de amiac.org) fallan y quedan
las iniciales; después, cargan del propio servidor local. El POST del boletín lo responde `servir.mjs`
(200) o la propia prueba (500, simulado con `page.route`). No hay servicios que provisionar (§19.6).

### What is deliberately not tested

- Layout shift numérico (CLS) y métricas de Lighthouse: no hay presupuesto acordado; las medidas de los esqueletos buscan CLS ≈ 0 pero no se miden.
- Lectores de pantalla y navegación solo con teclado: pase manual en §20.1.
- El envío real a Netlify Forms en producción: crearía una suscripción real; es manual en §20.1.
- `scripts/importar-contenido.mjs` en sí: se prueba por su resultado (grupo `contenido`).

---

## 14. Security & Secrets

| Concern | Control | Implemented in |
|---|---|---|
| Secret storage | No hay secretos en el repo; gh y netlify-cli guardan sus credenciales en sus propios almacenes | máquina del mantenedor |
| Secret rotation | NOT APPLICABLE — no hay claves del proyecto; las sesiones de gh/Netlify se renuevan con `gh auth login` / `netlify login` | — |
| Input validation | `type="email" required` + `checkValidity()` antes de enviar; Netlify valida en su lado | `index.html`, `contacto()` en site.js |
| Output encoding / XSS | todo el DOM se crea con `h()` (`textContent`, `setAttribute`); nada de `innerHTML` con datos | site.js (la única `innerHTML` es un SVG fijo del botón de menú) |
| SQL injection | NOT APPLICABLE — no hay base de datos | — |
| AuthN / AuthZ | NOT APPLICABLE — sitio público (§8) | — |
| CSRF | NOT APPLICABLE — el único POST es un formulario público a Netlify Forms sin sesión | — |
| Rate limiting / abuse | honeypot `bot-field` (`netlify-honeypot`) + filtro de spam de Netlify | `index.html` |
| Webhook verification | NOT APPLICABLE — no hay webhooks | — |
| Dependency audit | `npm audit --omit=dev` no aplica (no hay dependencias de runtime); las devDependencies solo corren en la máquina del mantenedor | — |
| Security headers | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Robots-Tag: noindex` (existentes); sin CSP (no-objetivo) | `netlify.toml` |
| PII handling | Correos del boletín: se guardan solo en Netlify Forms; los consulta el equipo de AMIAC/mantenedor; se borran desde el panel de Netlify | Netlify → Forms |
| Logging hygiene | Ningún script imprime credenciales; `probar-navegador.mjs` usa `prueba@ejemplo.com` | scripts |
| Cuentas | Nunca se usa `isacc-otium`; `gh repo create`, `git push`, `gh auth switch` y `netlify deploy` están en `ask` de `.claude/settings.json`; `git push --force` y `gh repo delete` en `deny` | `.claude/settings.json`, pasos 12 y 13 |

**Hard rules**
- Ningún secreto se versiona, se imprime ni llega al navegador.
- Ninguna acción sobre GitHub o Netlify que cambie algo se ejecuta sin un sí explícito del usuario en el chat.

**Datos regulados:** el boletín recaba correos electrónicos de personas en México, sujetos a la
LFPDPPP. El sitio ya enlaza el Aviso de Privacidad de AMIAC; confirmar con AMIAC que ese aviso cubre el
boletín está en la lista de lanzamiento (§12), no en el build.

---

## 15. Accessibility

**Objetivo: WCAG 2.2 nivel AA.**

### Baseline requirements

| Requirement | Rule |
|---|---|
| Semantic HTML | Se conservan `main`, `header`, `nav`, `footer` y la jerarquía de títulos existentes |
| Keyboard | Todo control sigue siendo `button` o `a`; el formulario se envía con Enter |
| Focus visible | `--anillo-foco`: 2px blanco + 4px `--azul` (6.70:1 sobre blanco), visible también sobre marino |
| Contrast | 10 pares verificados por script ≥ 4.5:1 (§7) |
| Forms | `#bol` con `<label for="bol">`; errores del navegador (`reportValidity`) y mensaje en texto, no solo color; campo trampa fuera de la vista y con `tabindex="-1"` |
| Images | Se conservan los `alt` existentes; esqueletos con `aria-hidden="true"` |
| Motion | Todo se anula con `prefers-reduced-motion: reduce` |
| Zoom / reflow | Sin desborde horizontal a 375px de ancho (lo comprueba `probar-navegador.mjs`) |
| Live regions | `aria-busy="true"` en contenedores mientras cargan, `false` al terminar; `#boletin-msg`, `#cuenta-m` y `#cuenta-ev` con `role="status"` |

### WCAG 2.2 additions — the ones most often missed

| SC | Requirement |
|---|---|
| 2.4.11 Focus Not Obscured (Min) | `[id] { scroll-margin-top: 96px; }` existente evita que la cabecera fija tape el foco al saltar a un ancla |
| 2.5.7 Dragging Movements | NOT APPLICABLE — no hay arrastre |
| 2.5.8 Target Size (Min) | botones ≥ 44px de alto (`.btn-chico` 44px, `.btn` 48px) |
| 3.3.7 Redundant Entry | NOT APPLICABLE — formulario de un campo |
| 3.3.8 Accessible Authentication (Min) | NOT APPLICABLE — no hay autenticación |

### Verification

```bash
node scripts/verificar.mjs tokens estados esqueletos   # expect: contraste AA, foco con anillo, movimiento reducido, esqueletos aria-hidden; exit 0
node scripts/probar-navegador.mjs --boletin            # expect: sin desborde a 375px, aria-busy restaurado; exit 0
```

Las comprobaciones automáticas cubren una parte. Antes del lanzamiento (§20.1): recorrido solo con
teclado de las 5 páginas y del boletín, una pasada con lector de pantalla (NVDA en Windows) sobre el
boletín y el directorio, y una pasada con zoom al 200%.

---

## 16. Observability & Cost

### Instrumentation

| Signal | Tool | What it captures | Who looks at it |
|---|---|---|---|
| Errors | NOT APPLICABLE en producción (sin rastreo de errores: no-objetivo); en el build, `probar-navegador.mjs` captura `pageerror` y errores de consola | — | constructor |
| Logs | registro de deploys de Netlify | cada deploy y su mensaje (`--message`) | mantenedor |
| Metrics | Netlify → Forms | número de suscripciones al boletín | AMIAC / mantenedor |
| Uptime | NOT APPLICABLE — vista previa sin compromiso de disponibilidad | — | — |

### The metrics that matter for this project

| Metric | Target | Alert at |
|---|---|---|
| Suscripciones al boletín | ≥ 1 en el primer mes tras el anuncio | 0 en un mes con sesión mensual anunciada (revisión manual) |
| Envíos por mes | < 80 % del límite gratuito de Netlify Forms | 80 % del límite |
| Peso de `public/` | < 100 MB | ≥ 100 MB (`du -sk public` en el paso 11) |

### Health check

NOT APPLICABLE como endpoint: el sitio es estático. La comprobación equivalente son los `curl` del
paso 14 (5 páginas en 200, formulario registrado), que se pueden repetir en cualquier momento.

### Cost model

| Service | Free tier | Cost at v1 scale | Cost at 10× | Cliff to watch |
|---|---|---|---|---|
| Netlify (hosting + Forms) | plan gratuito: ancho de banda y envíos de formularios mensuales limitados | 0 USD/mes | 0 USD/mes | superar el límite mensual de envíos de Forms o de ancho de banda del plan gratuito |
| GitHub (repo privado) | gratuito | 0 USD/mes | 0 USD/mes | ninguno a esta escala |

**Costo mensual estimado al publicar: 0 USD.** La partida más grande sería el ancho de banda de fotos;
la palanca ya está aplicada (WebP de 800px y caché de un año). Los videos siguen en amiac.org y no cuentan.

---

## 17. Model Routing

NOT APPLICABLE — this project does not call an LLM at runtime.

---

## 18. Skills to Use During Build

Ninguna es obligatoria; si una no está disponible, el constructor sigue las instrucciones literales
del paso y anota en una línea que no la usó.

| Skill | Build steps | Why | Install |
|---|---|---|---|
| frontend-design (se activa sola; sin barra) | 1, 2, 4 | criterio visual para estados y esqueletos sin salirse de la paleta | `/plugin marketplace add anthropics/skills` luego `/plugin install example-skills@anthropic-agent-skills` |
| emil-design-eng (se activa sola; sin barra) | 2, 3, 4 | duraciones y curvas de las transiciones, entrada de imágenes | `npx skills@latest add emilkowalski/skills` |
| actualizar-contenido (skill del proyecto, se activa sola) | 9, 10 y mantenimiento | importador → optimizador → verificar | ya incluida en `.claude/skills/actualizar-contenido/SKILL.md` (§19.4) |

---

## 19. Agent Workspace

El bundle emite como archivos reales, bajo `blueprints/amiac-terminar-sitio/workspace/`, todo lo que
el proyecto necesita antes del paso 1. `workspace/` reproduce el árbol del repo: la ruta de un archivo
dentro de `workspace/` es su ruta en el proyecto. El constructor copia **ese directorio completo** a la
raíz del repo con la primera línea del Bootstrap de §10, en su forma que no pisa nada:

```bash
cp -Rn blueprints/amiac-terminar-sitio/workspace/. . || true   # -n: no pisa archivos existentes; "|| true" porque BSD/macOS sale 1 al omitir y omitir es lo buscado
```

Archivos que la copia nunca sobrescribe una vez que existen: `package.json`, `package-lock.json`,
`.nvmrc`, `CLAUDE.md`, `AGENTS.md`, `.claude/**`, `scripts/*.mjs`. La única excepción deliberada es
`.gitignore`, que la segunda línea del Bootstrap sobrescribe (es un superconjunto del original y ningún
paso lo edita). En este repo hoy no hay `CLAUDE.md` ni `AGENTS.md`; si los hubiera, se **fusionan** a mano.

Formato de los archivos emitidos: JSON con 2 espacios y salto de línea final; Markdown y JS con 2
espacios. El repo no tiene formateador ni linter que los revise (§11, *Deliberately not used*), así que
no hay estilo de herramienta que igualar; `node --check` y `verificar.mjs` no leen nada fuera de
`public/` y `scripts/`.

**`.claude/commands/` no se emite.** Los flujos repetibles van en `.claude/skills/`.

### 19.1 `CLAUDE.md`

```markdown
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
```

### 19.2 `AGENTS.md`

```markdown
# AMIAC — sitio web: instrucciones para agentes

Sitio estático de la Academia Mexicana de Informática, A.C.: HTML, CSS y JS ES5 sin build; Netlify
publica `public/` tal cual.

## Comandos

Desde la raíz del repo, en Git Bash. Node ≥ 22.13.

| Tarea | Comando |
|---|---|
| Instalar herramientas | `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install` |
| Verificación estática | `npm run verificar` · grupos sueltos: `node scripts/verificar.mjs html tokens` |
| Sintaxis de site.js | `node --check public/assets/js/site.js` |
| Servidor local | `npm run servir` → http://127.0.0.1:4173/ |
| Prueba en navegador (Chrome del sistema) | `npm run probar` · `node scripts/probar-navegador.mjs --boletin` |
| Importar contenido | `node scripts/importar-contenido.mjs --descargar` |
| WebP de medios importados | `node scripts/optimizar-imagenes.mjs --importadas` |

`verificar.mjs` sale 0 si todo pasa, 1 si hay alguna `FALLA` y 2 si el uso es incorrecto.

## No negociable

1. Nunca edites `public/assets/js/data.js` a mano.
2. No toques la cuenta ni los repos de Otium (`isacc-otium`); GitHub solo con `Isacc-Cabrera`.
3. Pide permiso explícito antes de `gh repo create`, `git push` y `netlify deploy`.
4. No quites `noindex` ni `meta.vistaPrevia`.
5. ES5 en todo `public/`.
6. No inventes contenido de AMIAC.
7. No conectes el repo a Netlify para deploy continuo.
8. Nunca marques una tarea como hecha con un `verify` en rojo.

El plan de construcción está en `blueprints/amiac-terminar-sitio/` (`tasks.json` + `epics/`).
Arquitectura, convenciones y tokens de diseño: `CLAUDE.md` en este directorio (fuente de verdad).
```

### 19.3 `.claude/settings.json`

`allow` cubre cada comando de Verify de §9, del Bootstrap, de los Checkpoints y del gate de §20.1.
Lo que cambia una cuenta o un servicio remoto (`gh auth switch`, `gh repo create`, `git push`,
`netlify deploy`) está en `ask`: el permiso humano es parte del diseño. `deny` bloquea lo destructivo.

```json
{
  "permissions": {
    "allow": [
      "Bash(cp -Rn blueprints/amiac-terminar-sitio/workspace/. .)",
      "Bash(cp blueprints/amiac-terminar-sitio/workspace/.gitignore .gitignore)",
      "Bash(true)",
      "Bash(test *)",
      "Bash(git init*)",
      "Bash(git config *)",
      "Bash(npm install)",
      "Bash(PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install)",
      "Bash(PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci)",
      "Bash(git rev-parse *)",
      "Bash(git add *)",
      "Bash(git commit *)",
      "Bash(git tag *)",
      "Bash(git status*)",
      "Bash(git log*)",
      "Bash(git diff*)",
      "Bash(git ls-files *)",
      "Bash(npm ls*)",
      "Bash(git check-ignore *)",
      "Bash(git ls-remote *)",
      "Bash(git remote get-url *)",
      "Bash(node scripts/*)",
      "Bash(node --check *)",
      "Bash(grep *)",
      "Bash(du -sk public*)",
      "Bash(awk *)",
      "Bash(tr *)",
      "Bash(wc *)",
      "Bash(cut *)",
      "Bash(tail *)",
      "Bash(curl *)",
      "Bash(gh auth status*)",
      "Bash(gh repo view *)",
      "Bash(npx --yes netlify-cli@27.22.0 status)",
      "Bash(npx --yes netlify-cli@27.22.0 api listSiteForms *)",
      "Bash(npx --yes netlify-cli@27.22.0 api listSiteDeploys *)"
    ],
    "ask": [
      "Bash(gh auth switch *)",
      "Bash(gh repo create *)",
      "Bash(git push *)",
      "Bash(npx --yes netlify-cli@27.22.0 deploy *)"
    ],
    "deny": [
      "Read(./.env)",
      "Read(./.env.*)",
      "Bash(git push --force*)",
      "Bash(git push -f*)",
      "Bash(gh repo delete *)",
      "Bash(npx --yes netlify-cli@27.22.0 api deleteSite*)"
    ]
  }
}
```

### 19.4 Project skills — `.claude/skills/<name>/SKILL.md`

| Skill | Triggers on | What it automates |
|---|---|---|
| `actualizar-contenido` | "actualizar contenido", "traer lo nuevo de amiac.org", "importar académicos o eventos" | importador → `optimizar-imagenes.mjs --importadas` → verificar `html contenido medios presupuesto` → probar |

`workspace/.claude/skills/actualizar-contenido/SKILL.md`:

````markdown
---
name: actualizar-contenido
description: Refresca el contenido del sitio AMIAC desde amiac.org (académicos, eventos, consejos, documentos, fotos) y deja los medios en WebP. Úsala cuando pidan "actualizar contenido", "traer lo nuevo de amiac.org", "importar académicos o eventos" o cuando data.js esté desactualizado.
---

# Actualizar contenido desde amiac.org

## Cuándo usarla

- AMIAC publicó un evento, un académico o un documento nuevo en amiac.org.
- `node scripts/verificar.mjs contenido` o `medios` falla.
- Alguien pide "actualizar el contenido", "volver a importar" o "traer lo de amiac.org".

## Pasos

1. Importa (necesita red hacia amiac.org; no borra lo que ya está descargado):
   `node scripts/importar-contenido.mjs --descargar`
   Debe terminar con "con error: 0". Si sale vacío o falla, ajusta las funciones `leer*()` de
   `scripts/importar-contenido.mjs` leyendo el HTML real (el sitio guarda los datos en atributos
   `data-*` de los botones "Ver más"/"Abrir"). Máximo 3 intentos; si no converge, detente y avisa.
2. Genera los WebP de las imágenes nuevas (solo procesa las que no tienen `.webp` vigente):
   `node scripts/optimizar-imagenes.mjs --importadas`
   Este paso es obligatorio después del importador: con `meta.webp` en `true`, el sitio pide el
   `.webp` de cada imagen y una foto nueva sin su `.webp` se vería rota.
3. Verifica.

## Verify

```bash
node scripts/verificar.mjs html contenido medios presupuesto   # expect: cuatro líneas OK; exit 0
node scripts/probar-navegador.mjs                               # expect: ninguna FALLA; exit 0
```

## No hagas

- No edites `public/assets/js/data.js` a mano para "arreglar" un dato: corrige el importador o avisa
  a AMIAC.
- No inventes académicos, eventos ni textos si el importador no los encuentra.
- No subas videos (`multimediaEventos/*.mp4`) al repo: se siguen sirviendo desde amiac.org.
- No publiques (`netlify deploy`) sin permiso explícito en el chat.
````

### 19.5 `.claude/rules/*.md`

| File | `paths` globs | Covers |
|---|---|---|
| `.claude/rules/estilos-y-js.md` | `public/**` | ES5, nombres, `h()`/`listo()`, tokens, movimiento, contraste, imágenes, estructura de las páginas |

`workspace/.claude/rules/estilos-y-js.md`:

```markdown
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
```

### 19.6 Verify-critical config and local infrastructure

No hay ejecutor de pruebas con configuración, ni alias de rutas, ni servicios locales: las
verificaciones son scripts de Node que este bundle emite completos. Lo que un Verify necesita para
correr, y quién lo pone en disco:

| File | Path in the project | Which `Verify` commands need it | Resolution/env handling it carries | Bundle-path exclusion |
|---|---|---|---|---|
| `package.json` | `package.json` | todos los que usan sharp o playwright (pasos 1-7, 9-11, §20.1) | `"type": "module"`; devDependencies exactas; sharp trae su binario nativo por plataforma vía `npm install` (no copies `node_modules` entre sistemas); no lee variables de entorno | n/a — npm no recorre el árbol (no hay `workspaces`) |
| `.nvmrc` | `.nvmrc` | ninguno directamente; fija Node 24 | ninguna | n/a — no es una herramienta |
| `.gitignore` | `.gitignore` | ninguno; gobierna el primer commit del Bootstrap | ninguna | n/a — el bundle se versiona a propósito (§10) |
| `scripts/verificar.mjs` | `scripts/verificar.mjs` | casi todos los pasos y §20.1 | solo módulos `node:`; rutas resueltas desde su propia ubicación (`import.meta.url`), no desde el cwd; no lee variables de entorno | n/a — solo lee rutas fijas bajo `public/`, `netlify.toml`; nunca recorre la raíz ni `blueprints/` |
| `scripts/servir.mjs` | `scripts/servir.mjs` | lo importa `probar-navegador.mjs` | solo módulos `node:`; sirve `public/` relativo a su ubicación; no lee variables de entorno | n/a — solo sirve archivos bajo `public/` (rechaza rutas fuera) |
| `scripts/probar-navegador.mjs` | `scripts/probar-navegador.mjs` | pasos 1-7, 9-11, §20.1 | importa `playwright` por nombre y `./servir.mjs` con extensión; `channel: "chrome"`; no lee variables de entorno | n/a — no busca archivos: abre 5 URLs fijas |

`scripts/copiar-fuentes.mjs` y `scripts/optimizar-imagenes.mjs` no son de esta tabla: los crean los
pasos 5 y 6 con su contenido literal, antes de que ningún Verify los llame. Ningún Verify necesita un
servicio: el proyecto no tiene base de datos, colas ni almacenamiento externo, así que no hay archivo de
composición ni variables de conexión.

Contenido completo de cada archivo (idéntico byte a byte a `workspace/`):

`workspace/package.json`:

```json
{
  "name": "amiac-web",
  "private": true,
  "type": "module",
  "engines": {
    "node": ">=22.13"
  },
  "scripts": {
    "verificar": "node scripts/verificar.mjs todo",
    "servir": "node scripts/servir.mjs",
    "probar": "node scripts/probar-navegador.mjs"
  },
  "devDependencies": {
    "@fontsource/inter": "5.3.0",
    "@fontsource/manrope": "5.3.0",
    "playwright": "1.65.1",
    "sharp": "0.35.6"
  }
}
```

`workspace/.nvmrc`:

```text
24
```

`workspace/.gitignore`:

```text
.netlify
node_modules
.DS_Store
Thumbs.db
test-results
```

`workspace/scripts/verificar.mjs`:

```js
#!/usr/bin/env node
/**
 * Verificaciones estáticas del sitio AMIAC. Sin dependencias: solo módulos de Node.
 *
 *   node scripts/verificar.mjs <grupo> [<grupo> ...]
 *   node scripts/verificar.mjs todo
 *
 * Grupos: html, tokens, estados, esqueletos, fuentes, imagenes, boletin, cabeceras, contenido,
 * medios, presupuesto. "todo" corre todos en ese orden.
 *
 * Por cada grupo imprime "OK <grupo>" o una línea "FALLA <grupo>: <detalle>" por problema.
 * Sale 0 si todo pasó, 1 si hubo al menos una falla y 2 si no hay argumentos o un grupo no existe
 * (un uso incorrecto nunca cuenta como pase).
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const PAGINAS = {
  "index.html": "inicio",
  "academia.html": "academia",
  "comunidad.html": "comunidad",
  "eventos.html": "eventos",
  "aviso-privacidad.html": "aviso",
};
const CONTENEDORES = {
  "index.html": ["cifras", "eventos-recientes", "temas", "miembros-recientes", "pubs", "video-destacado", "redes"],
  "academia.html": ["linea-lista", "estatutos-docs", "publicaciones-docs"],
  "comunidad.html": ["periodos", "directivo-lista", "asesor-lista", "miembros", "ficha", "cuenta-m"],
  "eventos.html": ["ultimo-imagen", "ultimo-titulo", "ultimo-fecha", "filtro-anios", "filtro-temas", "eventos-lista", "cuenta-ev"],
  "aviso-privacidad.html": ["aviso-texto"],
};
const FUENTES = [
  "manrope-latin-500-normal.woff2",
  "manrope-latin-700-normal.woff2",
  "manrope-latin-800-normal.woff2",
  "inter-latin-400-normal.woff2",
  "inter-latin-500-normal.woff2",
  "inter-latin-600-normal.woff2",
];
const PRECARGA = ["inter-latin-400-normal.woff2", "manrope-latin-800-normal.woff2"];
const VARIANTES = [
  "mapa-640.avif",
  "mapa-640.webp",
  "mapa.avif",
  "mapa.webp",
  "emblema-640.avif",
  "emblema-640.webp",
  "emblema.avif",
  "emblema.webp",
];
const USOS_PICTURE = { "index.html": ["mapa", "emblema"], "eventos.html": ["emblema"] };
const MARCA = {
  "--marino": "#0a1e4a",
  "--marino-2": "#16306b",
  "--azul": "#1d4ed8",
  "--tinte": "#e8eefb",
  "--fondo": "#f4f6fb",
  "--blanco": "#ffffff",
  "--borde": "#e1e7f2",
  "--borde-fuerte": "#8794b3",
  "--texto": "#0f1b33",
  "--texto-2": "#33415f",
  "--tenue": "#4a5672",
  "--claro": "#c9d4ee",
  "--acento": "#f2c230",
  "--radio": "24px",
};
const NUEVOS = {
  "--acento-hover": "#e0ad12",
  "--exito": "#15803d",
  "--error": "#b91c1c",
  "--aviso": "#b45309",
  "--esp-1": "4px",
  "--esp-2": "8px",
  "--esp-3": "12px",
  "--esp-4": "16px",
  "--esp-5": "24px",
  "--esp-6": "32px",
  "--esp-7": "48px",
  "--esp-8": "64px",
  "--dur-rapida": "150ms",
  "--dur": "200ms",
  "--curva": "cubic-bezier(.2,.8,.2,1)",
  "--esqueleto-base": "#e8eefb",
  "--esqueleto-brillo": "#f4f6fb",
};
const PRESENTES = ["--anillo-foco", "--sombra-1", "--sombra-2", "--sombra-3"];
const PARES = [
  ["--texto", "--blanco"],
  ["--texto-2", "--blanco"],
  ["--tenue", "--fondo"],
  ["--blanco", "--marino"],
  ["--marino", "--acento"],
  ["--marino", "--acento-hover"],
  ["--azul", "--blanco"],
  ["--exito", "--blanco"],
  ["--error", "--blanco"],
  ["--aviso", "--blanco"],
];
const ENCABEZADO_DATOS = "/* Contenido del sitio. Lo genera scripts/importar-contenido.mjs; no editar a mano. */";

/* ---------- utilidades ---------- */
const abs = (rel) => path.join(RAIZ, ...rel.split("/"));
const existe = (rel) => fs.existsSync(abs(rel));
const leer = (rel) => fs.readFileSync(abs(rel), "utf8");
const tamano = (rel) => fs.statSync(abs(rel)).size;
const sinComentarios = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");

function atributos(texto) {
  const a = {};
  const re = /([^\s=<>/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let m;
  while ((m = re.exec(texto))) a[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  return a;
}
function atributosDeApertura(apertura) {
  return atributos(apertura.replace(/^<\s*[^\s>]+/, "").replace(/\/?>$/, ""));
}
function etiquetas(html, tag) {
  const out = [];
  const re = new RegExp("<" + tag + "\\b[^>]*>", "gi");
  let m;
  while ((m = re.exec(html))) out.push({ attrs: atributosDeApertura(m[0]), inicio: m.index, texto: m[0] });
  return out;
}
function todasLasEtiquetas(html) {
  const out = [];
  const re = /<[a-zA-Z][^>]*>/g;
  let m;
  while ((m = re.exec(html))) out.push({ attrs: atributosDeApertura(m[0]), texto: m[0] });
  return out;
}
/** Devuelve { attrs, interior } del elemento con ese id, emparejando aperturas y cierres de la misma etiqueta. */
function elementoPorId(html, id) {
  const re = new RegExp("<([a-zA-Z][\\w-]*)\\b[^>]*\\sid=\"" + id + "\"[^>]*>", "i");
  const m = re.exec(html);
  if (!m) return null;
  const tag = m[1].toLowerCase();
  const desde = m.index + m[0].length;
  const re2 = new RegExp("<(/?)" + tag + "\\b[^>]*>", "gi");
  re2.lastIndex = desde;
  let nivel = 1;
  let t;
  while ((t = re2.exec(html))) {
    if (t[1]) {
      nivel--;
      if (nivel === 0) return { attrs: atributosDeApertura(m[0]), interior: html.slice(desde, t.index) };
    } else if (!/\/>$/.test(t[0])) nivel++;
  }
  return null;
}
function esLocal(url) {
  return url && !url.startsWith("#") && !url.startsWith("//") && !/^[a-z][a-z0-9+.-]*:/i.test(url);
}
function limpiarUrl(url) {
  const sin = url.split("#")[0].split("?")[0];
  try {
    return decodeURIComponent(sin);
  } catch {
    return sin;
  }
}
function referenciasLocales(html) {
  const out = [];
  for (const { attrs } of todasLasEtiquetas(html)) {
    for (const k of ["src", "href"]) if (k in attrs && esLocal(attrs[k])) out.push(limpiarUrl(attrs[k]));
    if ("srcset" in attrs) {
      for (const parte of attrs.srcset.split(",")) {
        const url = parte.trim().split(/\s+/)[0];
        if (esLocal(url)) out.push(limpiarUrl(url));
      }
    }
  }
  return [...new Set(out)].filter(Boolean);
}
function cargarDatos() {
  const ctx = { window: {} };
  vm.runInNewContext(leer("public/assets/js/data.js"), ctx, { filename: "data.js" });
  return ctx.window.AMIAC_DATA;
}
function rutasDeMedios(D) {
  const r = [];
  const agregar = (x) => {
    if (typeof x === "string" && x && esLocal(x)) r.push(x);
  };
  (D.miembros || []).forEach((m) => agregar(m.foto));
  const c = D.consejos || {};
  (c.asesor || []).forEach((p) => agregar(p.foto));
  (c.directivo || []).forEach((d) => (d.integrantes || []).forEach((p) => agregar(p.foto)));
  (D.eventos || []).forEach((e) => {
    agregar(e.imagen);
    agregar(e.video);
    (e.fotos || []).forEach(agregar);
  });
  Object.values(D.documentos || {}).forEach((gs) => (gs || []).forEach((g) => (g.items || []).forEach((d) => agregar(d.url))));
  agregar((D.proximoEvento || {}).imagen);
  for (const pagina of Object.keys(PAGINAS)) {
    if (!existe("public/" + pagina)) continue;
    etiquetas(leer("public/" + pagina), "img").forEach((i) => agregar(i.attrs["data-media"]));
  }
  return [...new Set(r)];
}
function revisarMedios(f, D) {
  for (const ruta of rutasDeMedios(D)) if (!existe("public/" + ruta)) f(`medio referenciado inexistente: public/${ruta}`);
}
function recorrer(dirRel) {
  if (!existe(dirRel)) return [];
  return fs.readdirSync(abs(dirRel), { withFileTypes: true }).flatMap((d) => {
    const rel = dirRel + "/" + d.name;
    return d.isDirectory() ? recorrer(rel) : [rel];
  });
}
function reglas(css) {
  const out = [];
  (function analizar(texto) {
    let i = 0;
    while (i < texto.length) {
      const a = texto.indexOf("{", i);
      if (a < 0) break;
      const prelude = texto.slice(i, a).trim();
      let nivel = 1;
      let j = a + 1;
      while (j < texto.length && nivel) {
        if (texto[j] === "{") nivel++;
        else if (texto[j] === "}") nivel--;
        j++;
      }
      const cuerpo = texto.slice(a + 1, j - 1);
      if (/^@(media|supports)\b/.test(prelude)) {
        out.push({ at: prelude, selector: null, cuerpo });
        analizar(cuerpo);
      } else out.push({ at: prelude.startsWith("@") ? prelude : null, selector: prelude.startsWith("@") ? null : prelude, cuerpo });
      i = j;
    }
  })(sinComentarios(css));
  return out;
}
const piezas = (r) => (r.selector ? r.selector.split(",").map((s) => s.trim().replace(/\s+/g, " ")) : []);
const conSelector = (R, s) => R.filter((r) => piezas(r).some((p) => p.includes(s)));
function variablesRaiz(css) {
  const m = /:root\s*\{([^}]*)\}/.exec(sinComentarios(css));
  const v = {};
  if (!m) return v;
  for (const d of m[1].split(";")) {
    const i = d.indexOf(":");
    if (i > 0) v[d.slice(0, i).trim()] = d.slice(i + 1).trim();
  }
  return v;
}
const normalizar = (v) => String(v).toLowerCase().replace(/\s+/g, "").replace(/(^|[^\d])0\./g, "$1.");
function resolverColor(vars, nombre, vistos = new Set()) {
  if (vistos.has(nombre)) return null;
  vistos.add(nombre);
  const v = (vars[nombre] || "").trim();
  const ref = /^var\((--[\w-]+)\)$/.exec(v);
  if (ref) return resolverColor(vars, ref[1], vistos);
  return /^#([0-9a-f]{6}|[0-9a-f]{3})$/i.test(v) ? v : null;
}
function luminancia(hex) {
  let h = hex.slice(1);
  if (h.length === 3) h = h.replace(/./g, "$&$&");
  const c = [0, 2, 4]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contraste(a, b) {
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/* ---------- grupos ---------- */
function grupoHtml(f) {
  for (const [pagina, dataPage] of Object.entries(PAGINAS)) {
    const rel = "public/" + pagina;
    if (!existe(rel)) {
      f(`falta ${rel}`);
      continue;
    }
    const html = leer(rel);
    if (!/<html\s+lang="es-MX"\s*>/i.test(html)) f(`${pagina}: falta <html lang="es-MX">`);
    if (!/<meta\s+name="robots"\s+content="noindex"\s*\/?>/i.test(html)) f(`${pagina}: falta <meta name="robots" content="noindex">`);
    const body = etiquetas(html, "body")[0];
    if (!body || body.attrs["data-page"] !== dataPage) f(`${pagina}: <body data-page> debe ser "${dataPage}"`);
    const scripts = etiquetas(html, "script").map((s) => s.attrs.src || "");
    const iDatos = scripts.indexOf("assets/js/data.js");
    const iSitio = scripts.indexOf("assets/js/site.js");
    if (iDatos < 0 || iSitio < 0 || iDatos > iSitio) f(`${pagina}: debe cargar assets/js/data.js antes que assets/js/site.js`);
    for (const ref of referenciasLocales(html)) if (!existe("public/" + ref)) f(`${pagina}: referencia local inexistente "${ref}"`);
  }
  if (!existe("public/assets/js/site.js")) f("falta public/assets/js/site.js");
  else {
    const sitio = leer("public/assets/js/site.js");
    const prohibido = [
      [/=>/, "funciones flecha (=>)"],
      [/`/, "plantillas con acento grave"],
      [/\b(let|const)\s/, "let/const"],
      [/\bclass\s+[A-Za-z_$]/, "class"],
      [/\.\.\./, "spread/rest (...)"],
      [/\basync\s+function\b|\bawait\s/, "async/await"],
    ];
    for (const [re, que] of prohibido) if (re.test(sitio)) f(`site.js debe ser ES5: contiene ${que}`);
  }
  if (!existe("public/assets/js/data.js")) {
    f("falta public/assets/js/data.js");
    return;
  }
  let D;
  try {
    D = cargarDatos();
  } catch (e) {
    f(`data.js no evalúa: ${e.message}`);
    return;
  }
  if (!D || typeof D !== "object") {
    f("data.js no define window.AMIAC_DATA");
    return;
  }
  if (!leer("public/assets/js/data.js").startsWith(ENCABEZADO_DATOS)) f("data.js perdió su encabezado \"no editar a mano\"");
  if (!Array.isArray(D.eventos) || !D.eventos.length) f("data.js: eventos vacío o ausente");
  if (!Array.isArray(D.miembros) || !D.miembros.length) f("data.js: miembros vacío o ausente");
  if ((D.meta || {}).mediaBase === "") revisarMedios(f, D);
}

function grupoTokens(f) {
  const vars = variablesRaiz(leer("public/assets/css/styles.css"));
  if (!Object.keys(vars).length) {
    f("styles.css no tiene bloque :root");
    return;
  }
  for (const [k, v] of Object.entries(MARCA)) if (normalizar(vars[k] || "") !== normalizar(v)) f(`${k} debe conservar ${v} (tiene "${vars[k] || ""}")`);
  if (!/manrope/i.test(vars["--titulos"] || "")) f("--titulos debe seguir usando Manrope");
  if (!/inter/i.test(vars["--cuerpo"] || "")) f("--cuerpo debe seguir usando Inter");
  for (const [k, v] of Object.entries(NUEVOS)) if (normalizar(vars[k] || "") !== normalizar(v)) f(`${k} debe ser ${v} (tiene "${vars[k] || ""}")`);
  for (const k of PRESENTES) if (!vars[k]) f(`falta el token ${k}`);
  const anillo = normalizar(vars["--anillo-foco"] || "");
  if (anillo && !(anillo.includes("2px") && anillo.includes("4px") && anillo.includes("var(--azul)"))) f("--anillo-foco debe ser un anillo doble de 2px y 4px con var(--azul)");
  for (const [a, b] of PARES) {
    const ca = resolverColor(vars, a);
    const cb = resolverColor(vars, b);
    if (!ca || !cb) {
      f(`no se pudo resolver el color de ${a} o ${b}`);
      continue;
    }
    const r = contraste(ca, cb);
    if (r < 4.5) f(`contraste ${a}/${b} = ${r.toFixed(2)}:1, menor que 4.5:1`);
  }
}

function grupoEstados(f) {
  const css = leer("public/assets/css/styles.css");
  const R = reglas(css);
  for (const s of [".btn:active", ".btn:disabled", '.btn[aria-disabled="true"]', '.btn[aria-busy="true"]']) if (!conSelector(R, s).length) f(`falta una regla para ${s}`);
  const giro = conSelector(R, '.btn[aria-busy="true"]::after');
  if (!giro.length) f('falta la regla .btn[aria-busy="true"]::after (spinner)');
  else if (!giro.some((r) => /animation/.test(r.cuerpo))) f('.btn[aria-busy="true"]::after debe tener animation');
  if (!R.some((r) => r.at && /^@keyframes\s+girar\b/.test(r.at) && /rotate/.test(r.cuerpo))) f("falta @keyframes girar con rotate");
  if (!R.some((r) => piezas(r).some((p) => p.includes(":focus-visible")) && r.cuerpo.includes("var(--anillo-foco)"))) f(":focus-visible debe usar var(--anillo-foco)");
  const tarjeta = [...conSelector(R, "a.tarjeta:hover"), ...conSelector(R, "button.tarjeta:hover")];
  if (!tarjeta.some((r) => /transform/.test(r.cuerpo))) f("a.tarjeta:hover / button.tarjeta:hover debe tener transform");
  if (!conSelector(R, ":user-invalid").length) f("falta una regla :user-invalid");
  if (!R.some((r) => piezas(r).some((p) => p.includes(".btn-acento") && p.includes(":hover")) && r.cuerpo.includes("var(--acento-hover)"))) f(".btn-acento:hover debe usar var(--acento-hover)");
  if (/filter\s*:\s*brightness/.test(sinComentarios(css))) f("styles.css aún usa filter: brightness");
  if (!R.some((r) => r.at && /prefers-reduced-motion:\s*reduce/.test(r.at) && /animation/.test(r.cuerpo) && /transition/.test(r.cuerpo))) f("falta un bloque @media (prefers-reduced-motion: reduce) que anule animation y transition");
}

function grupoEsqueletos(f) {
  const R = reglas(leer("public/assets/css/styles.css"));
  const base = R.filter((r) => piezas(r).includes(".esqueleto"));
  if (!base.some((r) => /animation/.test(r.cuerpo))) f(".esqueleto debe definir una animation");
  if (!R.some((r) => r.at && /^@keyframes\s+brillo\b/.test(r.at))) f("falta @keyframes brillo");
  for (const s of [".esqueleto-tarjeta", ".esqueleto-avatar", ".esqueleto-linea", ".esqueleto-cifra", ".cargando"]) if (!conSelector(R, s).length) f(`falta la clase ${s}`);
  for (const [pagina, ids] of Object.entries(CONTENEDORES)) {
    if (!existe("public/" + pagina)) {
      f(`falta public/${pagina}`);
      continue;
    }
    const html = leer("public/" + pagina);
    for (const id of ids) {
      const el = elementoPorId(html, id);
      if (!el) {
        f(`${pagina}: no existe #${id}`);
        continue;
      }
      if (el.attrs["aria-busy"] !== "true") f(`${pagina}: #${id} debe llevar aria-busy="true"`);
      const hijos = todasLasEtiquetas(el.interior).filter((t) => "data-esqueleto" in t.attrs && t.attrs["aria-hidden"] === "true");
      if (!hijos.length) f(`${pagina}: #${id} necesita un hijo con data-esqueleto y aria-hidden="true"`);
    }
  }
}

function grupoFuentes(f) {
  const css = leer("public/assets/css/styles.css");
  if (/fonts\.(googleapis|gstatic)\.com/.test(css)) f("styles.css referencia Google Fonts");
  for (const pagina of Object.keys(PAGINAS)) {
    const html = leer("public/" + pagina);
    if (/fonts\.(googleapis|gstatic)\.com/.test(html)) f(`${pagina}: referencia Google Fonts`);
    const precargas = etiquetas(html, "link").filter((l) => (l.attrs.rel || "").split(/\s+/).includes("preload"));
    for (const p of PRECARGA) {
      const l = precargas.find((x) => (x.attrs.href || "") === "assets/fonts/" + p);
      if (!l) f(`${pagina}: falta <link rel="preload"> de assets/fonts/${p}`);
      else if (l.attrs.as !== "font" || l.attrs.type !== "font/woff2" || !("crossorigin" in l.attrs)) f(`${pagina}: la precarga de ${p} necesita as="font" type="font/woff2" crossorigin`);
    }
  }
  const caras = reglas(css).filter((r) => r.at && /^@font-face\b/.test(r.at));
  for (const n of FUENTES) {
    if (!existe("public/assets/fonts/" + n)) f(`falta public/assets/fonts/${n}`);
    const cara = caras.find((r) => r.cuerpo.includes("../fonts/" + n));
    if (!cara) f(`falta @font-face para ${n}`);
    else if (!/font-display\s*:\s*swap/.test(cara.cuerpo)) f(`@font-face de ${n} necesita font-display: swap`);
  }
}

function grupoImagenes(f) {
  for (const v of VARIANTES) if (!existe("public/assets/img/" + v)) f(`falta public/assets/img/${v}`);
  for (const [pagina, nombres] of Object.entries(USOS_PICTURE)) {
    const html = leer("public/" + pagina);
    const bloques = [...html.matchAll(/<picture\b[^>]*>([\s\S]*?)<\/picture>/gi)].map((m) => m[1]);
    for (const n of nombres) {
      const b = bloques.find((x) => x.includes(`assets/img/${n}.`));
      if (!b) {
        f(`${pagina}: ${n} debe ir dentro de <picture>`);
        continue;
      }
      const fuentes = etiquetas(b, "source");
      for (const [tipo, ext] of [["image/avif", "avif"], ["image/webp", "webp"]]) {
        const s = fuentes.find((x) => x.attrs.type === tipo);
        if (!s) f(`${pagina}: <picture> de ${n} sin <source type="${tipo}">`);
        else if (!(s.attrs.srcset || "").includes(`${n}-640.${ext}`) || !(s.attrs.srcset || "").includes(`${n}.${ext}`)) f(`${pagina}: srcset ${ext} de ${n} debe listar ${n}-640.${ext} y ${n}.${ext}`);
      }
      const img = etiquetas(b, "img")[0];
      if (!img || !new RegExp(`^assets/img/${n}\\.(jpg|png)$`).test(img.attrs.src || "")) f(`${pagina}: <picture> de ${n} necesita el <img> original de respaldo`);
      else {
        if (!img.attrs.width || !img.attrs.height) f(`${pagina}: <img> de ${n} necesita width y height`);
        if (n === "mapa" && (img.attrs.fetchpriority !== "high" || "loading" in img.attrs)) f(`${pagina}: mapa debe llevar fetchpriority="high" y no llevar loading`);
        if (n === "emblema" && (img.attrs.loading !== "lazy" || img.attrs.decoding !== "async")) f(`${pagina}: emblema debe llevar loading="lazy" decoding="async"`);
      }
    }
  }
  for (const pagina of Object.keys(PAGINAS)) {
    const html = leer("public/" + pagina);
    for (const src of ["assets/js/data.js", "assets/js/site.js"]) {
      const s = etiquetas(html, "script").find((x) => x.attrs.src === src);
      if (!s || !("defer" in s.attrs)) f(`${pagina}: <script src="${src}"> debe llevar defer`);
    }
  }
}

function grupoBoletin(f) {
  const html = leer("public/index.html");
  const form = etiquetas(html, "form").find((x) => x.attrs.name === "boletin");
  if (!form) {
    f('index.html: falta <form name="boletin">');
    return;
  }
  if ((form.attrs.method || "").toUpperCase() !== "POST") f('el formulario debe llevar method="POST"');
  if (form.attrs["data-netlify"] !== "true") f('el formulario debe llevar data-netlify="true"');
  if (form.attrs["netlify-honeypot"] !== "bot-field") f('el formulario debe llevar netlify-honeypot="bot-field"');
  if (form.attrs.id !== "boletin") f('el formulario debe conservar id="boletin"');
  const el = elementoPorId(html, "boletin");
  const campos = el ? etiquetas(el.interior, "input").map((x) => x.attrs) : [];
  if (!campos.some((a) => a.type === "hidden" && a.name === "form-name" && a.value === "boletin")) f('falta <input type="hidden" name="form-name" value="boletin">');
  if (!campos.some((a) => a.name === "bot-field")) f('falta el campo trampa name="bot-field"');
  if (!campos.some((a) => a.id === "bol" && a.name === "email" && a.type === "email")) f('#bol debe llevar name="email" type="email"');
  const sitio = leer("public/assets/js/site.js");
  for (const t of ["XMLHttpRequest", "aria-busy", "nota-exito", "nota-error"]) if (!sitio.includes(t)) f(`site.js debe usar ${t}`);
  const R = reglas(leer("public/assets/css/styles.css"));
  for (const s of [".nota-exito", ".nota-error"]) if (!conSelector(R, s).length) f(`styles.css debe definir ${s}`);
}

function grupoCabeceras(f) {
  const toml = leer("netlify.toml");
  if (!/^\s*publish\s*=\s*"public"\s*$/m.test(toml)) f('netlify.toml debe conservar publish = "public"');
  const bloques = toml
    .split(/^\s*\[\[headers\]\]\s*$/m)
    .slice(1)
    .map((b) => ({ para: (/^\s*for\s*=\s*"([^"]+)"/m.exec(b) || [])[1], texto: b }));
  const de = (ruta) => bloques.find((b) => b.para === ruta);
  const todo = de("/*");
  if (!todo) f('falta el bloque [[headers]] for = "/*"');
  else {
    if (!/X-Robots-Tag\s*=\s*"noindex"/.test(todo.texto)) f('"/*" debe conservar X-Robots-Tag = "noindex"');
    if (!/X-Content-Type-Options\s*=\s*"nosniff"/.test(todo.texto)) f('"/*" debe conservar X-Content-Type-Options = "nosniff"');
    if (!/Referrer-Policy\s*=\s*"strict-origin-when-cross-origin"/.test(todo.texto)) f('"/*" debe conservar Referrer-Policy');
  }
  for (const ruta of ["/assets/fonts/*", "/assets/img/*", "/img/*"]) {
    const b = de(ruta);
    if (!b || !/Cache-Control\s*=\s*"public, max-age=31536000, immutable"/.test(b.texto)) f(`${ruta} debe llevar Cache-Control = "public, max-age=31536000, immutable"`);
  }
  for (const ruta of ["/assets/css/*", "/assets/js/*"]) {
    const b = de(ruta);
    if (!b || !/Cache-Control\s*=\s*"public, max-age=3600, must-revalidate"/.test(b.texto)) f(`${ruta} debe llevar Cache-Control = "public, max-age=3600, must-revalidate"`);
  }
  const amplio = de("/assets/*");
  if (amplio && /Cache-Control/.test(amplio.texto)) f('quita Cache-Control de "/assets/*": Netlify combina los valores de todas las reglas que coinciden');
}

function grupoContenido(f) {
  const D = cargarDatos();
  const meta = D.meta || {};
  if (meta.origen !== "importador") f(`meta.origen debe ser "importador" (es "${meta.origen}")`);
  if ((D.miembros || []).length < 85) f(`se esperaban al menos 85 académicos (hay ${(D.miembros || []).length})`);
  if ((D.eventos || []).length < 20) f(`se esperaban al menos 20 eventos (hay ${(D.eventos || []).length})`);
  if (meta.mediaBase !== "") f(`meta.mediaBase debe ser "" (es "${meta.mediaBase}")`);
  revisarMedios(f, D);
}

function grupoMedios(f) {
  const D = cargarDatos();
  if ((D.meta || {}).webp !== true) f("meta.webp debe ser true");
  if (!existe("public/img")) {
    f("no existe public/img");
    return;
  }
  for (const rel of recorrer("public/img")) {
    if (!/\.(jpe?g|png)$/i.test(rel)) continue;
    const hermano = rel.replace(/\.(jpe?g|png)$/i, ".webp");
    if (!existe(hermano)) f(`falta ${hermano}`);
  }
}

function grupoPresupuesto(f) {
  const limites = [
    ["public/assets/css/styles.css", 45],
    ["public/assets/js/site.js", 45],
    ["public/assets/js/data.js", 300],
    ...FUENTES.map((n) => ["public/assets/fonts/" + n, 60]),
    ["public/assets/img/mapa.avif", 90],
    ["public/assets/img/emblema.avif", 90],
  ];
  for (const [rel, kb] of limites) {
    if (!existe(rel)) f(`falta ${rel}`);
    else if (tamano(rel) > kb * 1024) f(`${rel} pesa ${(tamano(rel) / 1024).toFixed(1)} KB, más que ${kb} KB`);
  }
  for (const rel of recorrer("public/img")) {
    if (/\.webp$/i.test(rel) && tamano(rel) > 150 * 1024) f(`${rel} pesa ${(tamano(rel) / 1024).toFixed(1)} KB, más que 150 KB`);
  }
}

const GRUPOS = {
  html: grupoHtml,
  tokens: grupoTokens,
  estados: grupoEstados,
  esqueletos: grupoEsqueletos,
  fuentes: grupoFuentes,
  imagenes: grupoImagenes,
  boletin: grupoBoletin,
  cabeceras: grupoCabeceras,
  contenido: grupoContenido,
  medios: grupoMedios,
  presupuesto: grupoPresupuesto,
};

const args = process.argv.slice(2);
const pedidos = args.flatMap((a) => (a === "todo" ? Object.keys(GRUPOS) : [a]));
const desconocidos = pedidos.filter((g) => !Object.hasOwn(GRUPOS, g));
if (!args.length || desconocidos.length) {
  if (desconocidos.length) console.error(`Grupo desconocido: ${desconocidos.join(", ")}`);
  console.error(`Uso: node scripts/verificar.mjs <grupo...> | todo\nGrupos: ${Object.keys(GRUPOS).join(", ")}`);
  process.exit(2);
}
let fallas = 0;
for (const g of [...new Set(pedidos)]) {
  const problemas = [];
  try {
    GRUPOS[g]((d) => problemas.push(d));
  } catch (e) {
    problemas.push(`error inesperado: ${e.message}`);
  }
  if (problemas.length) {
    fallas += problemas.length;
    for (const p of problemas) console.log(`FALLA ${g}: ${p}`);
  } else console.log(`OK ${g}`);
}
process.exitCode = fallas ? 1 : 0;
```

`workspace/scripts/servir.mjs`:

```js
#!/usr/bin/env node
/**
 * Servidor estático de public/ para revisar el sitio en local. Sin dependencias.
 *
 *   node scripts/servir.mjs [puerto]      -> http://127.0.0.1:4173/ si no se indica puerto
 *
 * GET y HEAD sirven archivos de public/ ("/" sirve index.html) y responden 404 si no existen.
 * POST a "/" responde 200: simula la recepción de Netlify Forms para el boletín.
 * Cualquier otro método, o un POST a otra ruta, responde 405.
 * Exporta iniciar(puerto, host) para scripts/probar-navegador.mjs; devuelve el http.Server.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PUBLIC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "public");
const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
};

function manejar(req, res) {
  let ruta;
  try {
    ruta = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  if (req.method === "POST") {
    if (ruta !== "/") {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    req.resume();
    req.on("end", () => res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" }).end("ok"));
    return;
  }
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD, POST" }).end();
    return;
  }
  if (ruta.endsWith("/")) ruta += "index.html";
  const archivo = path.resolve(PUBLIC, "." + ruta);
  if (!archivo.startsWith(PUBLIC + path.sep)) {
    res.writeHead(404).end();
    return;
  }
  fs.stat(archivo, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("No encontrado");
      return;
    }
    res.writeHead(200, {
      "Content-Type": TIPOS[path.extname(archivo).toLowerCase()] || "application/octet-stream",
      "Content-Length": st.size,
      "Cache-Control": "no-store",
    });
    if (req.method === "HEAD") res.end();
    else fs.createReadStream(archivo).pipe(res);
  });
}

export function iniciar(puerto = 4173, host = "127.0.0.1") {
  const servidor = http.createServer(manejar);
  servidor.listen(puerto, host);
  return servidor;
}

const directo = process.argv[1] && path.resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase();
if (directo) {
  const servidor = iniciar(Number(process.argv[2] || 4173));
  servidor.on("listening", () => console.log(`Sirviendo public/ en http://127.0.0.1:${servidor.address().port}/  (Ctrl+C para salir)`));
}
```

`workspace/scripts/probar-navegador.mjs`:

```js
#!/usr/bin/env node
/**
 * Prueba de humo en un navegador real: Chrome instalado en el sistema, manejado con Playwright
 * (channel "chrome"; no se descargan navegadores).
 *
 *   node scripts/probar-navegador.mjs             -> las 5 páginas en 375x812 y 1280x800
 *   node scripts/probar-navegador.mjs --boletin   -> además, envío del boletín (éxito y error) en index.html
 *
 * Levanta scripts/servir.mjs en un puerto libre de 127.0.0.1 y bloquea toda petición a otro host,
 * así la prueba no depende de la red (las imágenes de amiac.org fallan y quedan las iniciales).
 * Imprime "OK <página> <vista>" o "FALLA <página> <vista>: <detalle>". Sale 0 si todo pasó, 1 si no.
 * Cierra el navegador y el servidor siempre.
 */
import { once } from "node:events";
import { chromium } from "playwright";
import { iniciar } from "./servir.mjs";

const PAGINAS = ["index.html", "academia.html", "comunidad.html", "eventos.html", "aviso-privacidad.html"];
const VISTAS = [
  { nombre: "375x812", width: 375, height: 812 },
  { nombre: "1280x800", width: 1280, height: 800 },
];
const CON_BOLETIN = process.argv.includes("--boletin");
const IGNORAR = "Failed to load resource";
const BOTON = '#boletin button[type="submit"]';

let fallas = 0;
function reportar(nombre, errores) {
  if (errores.length) {
    fallas += errores.length;
    for (const e of errores) console.log(`FALLA ${nombre}: ${e}`);
  } else console.log(`OK ${nombre}`);
}
const primeraLinea = (e) => String((e && e.message) || e).split("\n")[0];

async function abrir(navegador, vista, errores) {
  const contexto = await navegador.newContext({ viewport: { width: vista.width, height: vista.height } });
  await contexto.route((url) => url.hostname !== "127.0.0.1", (ruta) => ruta.abort());
  const pagina = await contexto.newPage();
  pagina.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes(IGNORAR)) errores.push(`consola: ${m.text()}`);
  });
  pagina.on("pageerror", (e) => errores.push(`pageerror: ${primeraLinea(e)}`));
  return { contexto, pagina };
}

async function revisarPagina(navegador, base, archivo, vista) {
  const errores = [];
  const { contexto, pagina } = await abrir(navegador, vista, errores);
  try {
    await pagina.goto(base + archivo, { waitUntil: "networkidle", timeout: 60000 });
    const r = await pagina.evaluate(() => {
      const ocupados = Array.prototype.slice
        .call(document.querySelectorAll('[aria-busy="true"]'))
        .filter((e) => e.tagName !== "BUTTON")
        .map((e) => (e.id ? "#" + e.id : e.tagName.toLowerCase()));
      const meta = (window.AMIAC_DATA || {}).meta || {};
      const sinWebp =
        meta.webp === true
          ? Array.prototype.slice
              .call(document.images)
              .map((i) => i.getAttribute("src") || "")
              .filter((s) => /(^|\/)img\//.test(s) && !/assets\/img\//.test(s) && !/\.webp$/i.test(s))
          : [];
      return {
        esqueletos: document.querySelectorAll("[data-esqueleto]").length,
        ocupados,
        sinWebp,
        ancho: document.documentElement.scrollWidth,
        ventana: window.innerWidth,
      };
    });
    if (r.esqueletos) errores.push(`quedan ${r.esqueletos} elementos [data-esqueleto]`);
    if (r.ocupados.length) errores.push(`quedan aria-busy="true" en ${r.ocupados.join(", ")}`);
    if (r.sinWebp.length) errores.push(`meta.webp es true pero estas imágenes no son .webp: ${r.sinWebp.slice(0, 5).join(", ")}`);
    if (r.ancho > r.ventana) errores.push(`desborde horizontal: scrollWidth ${r.ancho} > innerWidth ${r.ventana}`);
  } catch (e) {
    errores.push(primeraLinea(e));
  } finally {
    await contexto.close();
  }
  return errores;
}

async function enviarBoletin(navegador, base, respuesta) {
  const errores = [];
  const { contexto, pagina } = await abrir(navegador, VISTAS[1], errores);
  try {
    await pagina.route(
      (url) => url.pathname === "/",
      async (ruta) => {
        if (ruta.request().method() !== "POST") return ruta.fallback();
        await new Promise((r) => setTimeout(r, 300));
        if (respuesta === "exito") return ruta.continue();
        return ruta.fulfill({ status: 500, contentType: "text/plain", body: "error" });
      },
    );
    await pagina.goto(base + "index.html", { waitUntil: "networkidle", timeout: 60000 });
    await pagina.fill("#bol", "prueba@ejemplo.com");
    const ocupado = pagina.waitForSelector(BOTON + '[aria-busy="true"]', { timeout: 3000 }).then(
      () => true,
      () => false,
    );
    await pagina.click(BOTON);
    if (!(await ocupado)) errores.push('el botón nunca tuvo aria-busy="true" durante el envío');
    const clase = respuesta === "exito" ? "nota-exito" : "nota-error";
    await pagina.waitForFunction(
      (c) => {
        const m = document.querySelector("#boletin-msg");
        return !!m && m.classList.contains(c) && m.textContent.trim().length > 0;
      },
      clase,
      { timeout: 5000 },
    );
    const fin = await pagina.evaluate((sel) => {
      const b = document.querySelector(sel);
      const meta = (window.AMIAC_DATA || {}).meta || {};
      return {
        busy: b.getAttribute("aria-busy"),
        deshabilitado: b.disabled,
        valor: document.querySelector("#bol").value,
        mensaje: document.querySelector("#boletin-msg").textContent,
        correo: (meta.contacto || {}).email || "",
      };
    }, BOTON);
    if (fin.busy === "true" || fin.deshabilitado) errores.push("el botón no se restauró al terminar el envío");
    if (respuesta === "exito" && fin.valor !== "") errores.push("el formulario no se reinició tras el envío exitoso");
    if (respuesta === "error" && fin.correo && !fin.mensaje.includes(fin.correo)) errores.push(`el mensaje de error no incluye ${fin.correo}`);
  } catch (e) {
    errores.push(primeraLinea(e));
  } finally {
    await contexto.close();
  }
  return errores;
}

let servidor;
let navegador;
try {
  servidor = iniciar(0);
  await once(servidor, "listening");
  const base = `http://127.0.0.1:${servidor.address().port}/`;
  navegador = await chromium.launch({ channel: "chrome", headless: true });
  for (const vista of VISTAS) {
    for (const archivo of PAGINAS) reportar(`${archivo} ${vista.nombre}`, await revisarPagina(navegador, base, archivo, vista));
  }
  if (CON_BOLETIN) {
    reportar("boletin-exito index.html 1280x800", await enviarBoletin(navegador, base, "exito"));
    reportar("boletin-error index.html 1280x800", await enviarBoletin(navegador, base, "error"));
  }
} catch (e) {
  reportar("general", [primeraLinea(e)]);
} finally {
  if (navegador) await navegador.close().catch(() => {});
  if (servidor) {
    if (servidor.closeAllConnections) servidor.closeAllConnections();
    await new Promise((r) => servidor.close(() => r()));
  }
}
process.exitCode = fallas ? 1 : 0;
```

**Ninguna herramienta emitida o invocada recorre el árbol buscando configuración** (no hay formateador,
linter, verificador de tipos ni runner con descubrimiento), así que el bundle en `blueprints/` no es una
segunda raíz para nadie. `verificar.mjs` solo lee `public/`, `netlify.toml` y rutas fijas; `du` recibe
`public`; `netlify deploy` recibe `--dir public`.

**Variables de entorno:** ninguna herramienta de este blueprint lee variables de entorno.
`PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1` va como prefijo en la misma línea de cada `npm install` / `npm ci`
(Bootstrap, §20.1, CLAUDE.md, AGENTS.md, README); es el único mecanismo y está en cada sitio donde se
escribe el comando.

#### Resolution convention matrix

**La convención, dicha una vez:** el sitio usa scripts clásicos ES5 sin `import` (cargados con
`<script defer>` por ruta relativa `assets/js/…`); las herramientas son ESM `.mjs` que importan módulos
internos con prefijo `node:`, dependencias por nombre de paquete y archivos propios por ruta relativa
**con extensión** (`./servir.mjs`).

| Context | Command that exercises it | Convention as it appears there | Config + literal setting that makes it work |
|---|---|---|---|
| Application source (navegador) | `node scripts/probar-navegador.mjs` (Chrome carga las páginas) | `<script src="assets/js/data.js" defer>` y `<script src="assets/js/site.js" defer>`, sin módulos | el propio HTML; `servir.mjs` sirve `.js` como `text/javascript` |
| Application source (sintaxis) | `node --check public/assets/js/site.js` | IIFE con `"use strict"` | `package.json` `"type": "module"` hace que Node analice `site.js` como ESM; es válido porque una IIFE estricta sin `import` también es un módulo válido (verificado: `node --check` sale 0 sobre el `site.js` actual y sobre la versión simulada con todos los fragmentos de §9) |
| Datos (`data.js`) | `node scripts/verificar.mjs html` | asignación a `window.AMIAC_DATA` | `vm.runInNewContext` con `{ window: {} }` en `verificar.mjs`: lo evalúa como script, no como módulo |
| Test files | `node scripts/probar-navegador.mjs` | `import { chromium } from "playwright"`; `import { iniciar } from "./servir.mjs"` | `.mjs` siempre es ESM; `playwright` resuelto desde `node_modules` (instalado en el Bootstrap) |
| Standalone scripts | `node scripts/verificar.mjs html`, `node scripts/optimizar-imagenes.mjs --estaticas`, `node scripts/copiar-fuentes.mjs`, `node scripts/importar-contenido.mjs --descargar` | `node:fs`, `node:path`, `node:url`, `node:vm`, `node:http`, `node:events`; `sharp` por nombre | `.mjs` = ESM sin depender de `"type"`; Node ≥ 22.13 (`engines`) da `import.meta.url` y `await` de nivel superior |
| Build / bundle | NOT APPLICABLE — no hay build: `npx --yes netlify-cli@27.22.0 deploy --prod --no-build --dir public …` publica los archivos tal cual | idéntica al navegador | `netlify.toml` `publish = "public"` + `--no-build` |

#### Cross-artifact value reconciliation

| Shared value | Single source — the file that decides it | Literal value | Every other place it appears | Compared |
|---|---|---|---|---|
| Directorio publicado | `netlify.toml` — `publish` | `public` | deploy `--dir public` (paso 13, §12, CLAUDE.md, README) · `servir.mjs` (`"..", "public"`) · `verificar.mjs` (`public/…`) · `du -sk public` (paso 11, §20.1) · §3 | yes |
| Id del proyecto Netlify | Netlify (PLAN.md lo registra) | `ff6ef1e8-1a63-49e1-99bd-94099e3534ae` | deploy (paso 13, §12, CLAUDE.md, README) · `listSiteForms` (paso 14, §20.1) · `restoreSiteDeploy` (§12) · PLAN.md (paso 14) | yes |
| URL publicada | Netlify | `https://amiac-rediseno.netlify.app` | pasos 13 y 14 · §20.1 · CLAUDE.md · PLAN.md | yes |
| Versión de netlify-cli | §11 | `netlify-cli@27.22.0` | pasos 13 y 14 · §12 · §20.1 · `settings.json` (`status`, `api *`, `deploy *`) · CLAUDE.md · README · PLAN.md | yes |
| Repo de GitHub | decisión del usuario | `Isacc-Cabrera/amiac-web` | paso 12 (create, view, `get-url`) · CLAUDE.md · PLAN.md | yes |
| Ruta del bundle | §10 Bootstrap | `blueprints/amiac-terminar-sitio/workspace/` | `settings.json` (`cp -Rn …`, `cp …/.gitignore …`) · §19 · CLAUDE.md · AGENTS.md | yes |
| Host y puerto local | `servir.mjs` — `iniciar(puerto = 4173, host = "127.0.0.1")` | `127.0.0.1`, `4173` | `probar-navegador.mjs` (`url.hostname !== "127.0.0.1"`, puerto 0 = libre) · CLAUDE.md · AGENTS.md · README · §12 | yes |
| Valores de `data-page` | `public/*.html` — `<body data-page>` | `inicio`, `academia`, `comunidad`, `eventos`, `aviso` | `verificar.mjs` `PAGINAS` · `site.js` (tabla de funciones) | yes |
| Ids de contenedores dinámicos | `public/*.html` | los 24 ids de `verificar.mjs` `CONTENEDORES` | marcado del paso 4 · reemplazos de `site.js` del paso 3 · criterio del paso 4 | yes |
| Nombres de archivo de fuentes | `@fontsource/*/files/` | `manrope-latin-{500,700,800}-normal.woff2`, `inter-latin-{400,500,600}-normal.woff2` | `copiar-fuentes.mjs` `FUENTES` · `verificar.mjs` `FUENTES`/`PRECARGA` · `@font-face` del paso 5 (`../fonts/…`) · precargas (`assets/fonts/…`) · paso 13 (`inter-latin-400-normal.woff2`) | yes |
| Nombres de variantes de imagen | `optimizar-imagenes.mjs` — `` `${base}${sufijo}.avif|webp` `` con sufijos `-640` y vacío | `mapa-640.avif`, `mapa-640.webp`, `mapa.avif`, `mapa.webp`, `emblema-640.avif`, `emblema-640.webp`, `emblema.avif`, `emblema.webp` | `verificar.mjs` `VARIANTES` y `presupuesto` · `<picture>` del paso 6 · §3 | yes |
| Encabezado de `data.js` | `importar-contenido.mjs` (`writeFile`) | `/* Contenido del sitio. Lo genera scripts/importar-contenido.mjs; no editar a mano. */` | `optimizar-imagenes.mjs` `ENCABEZADO` · `verificar.mjs` `ENCABEZADO_DATOS` · §4 | yes |
| Valor de `meta.origen` importado | `importar-contenido.mjs` (`D.meta.origen = "importador"`) | `importador` | `verificar.mjs contenido` · criterio del paso 9 | yes |
| Nombre del formulario | `public/index.html` — `name` y `form-name` | `boletin` | `verificar.mjs boletin` · `probar-navegador.mjs` (`#boletin`) · paso 14 (`listSiteForms`, `"boletin"`) | yes |
| Clases de mensaje | `styles.css` (paso 7) | `nota-exito`, `nota-error` | `site.js contacto()` · `probar-navegador.mjs` · `verificar.mjs boletin` | yes |
| Cabeceras de caché | `netlify.toml` (paso 8) | `public, max-age=31536000, immutable` · `public, max-age=3600, must-revalidate` | `verificar.mjs cabeceras` · Verify de los pasos 13 y 14 | yes |
| Nombres de etiqueta | §9 regla 2 | `paso-00` … `paso-14` | Checkpoints · `tasks.json` `checkpoint` · épicas · Bootstrap (`paso-00`) · paso 12 (`paso-11`) · §20.1 | yes |
| Versión de Node | `package.json` `engines` | `>=22.13` | `.nvmrc` (`24`, dentro del rango) · CLAUDE.md · AGENTS.md · README · §10 | yes |
| Nombres de los scripts npm | `package.json` `scripts` | `verificar`, `servir`, `probar` | CLAUDE.md · AGENTS.md · README (paso 11, `npm run verificar`, `npm run probar`) | yes |

Cada contrato entre dos artefactos se ejercita en el primer paso donde existen ambos lados: los
scripts de verificación y el sitio, en el paso 1 (`probar-navegador.mjs`); fuentes ↔ CSS ↔ precargas,
en el paso 5; variantes ↔ `<picture>`, en el paso 6; formulario ↔ JS ↔ CSS, en el paso 7;
`netlify.toml` ↔ Netlify, en el paso 13 (primer deploy); formulario ↔ Netlify Forms, en el paso 14.

#### Byte-exact artifact reconciliation

Este blueprint no escribe archivos dorados ni salidas esperadas byte a byte. Las únicas igualdades
literales comparan contra valores que devuelve un servicio externo:

| Byte-exact artifact | Authored by | First diffed at | Blueprint rules that constrain it | Runtime call that produces it, on the §11 pin | Both confirmed |
|---|---|---|---|---|---|
| `PRIVATE` | paso 12 (Verify) | paso 12 | §1/§12: el repo es privado | `gh repo view Isacc-Cabrera/amiac-web --json visibility -q .visibility` devuelve el enum de visibilidad de la API de GitHub (`PRIVATE`/`PUBLIC`/`INTERNAL`) | yes |
| `200` (código HTTP) | pasos 13 y 14 | paso 13 | §5 *Routes* | `curl -s -o /dev/null -w '%{http_code}'` imprime el código de 3 dígitos | yes |
| `x-robots-tag: noindex` (sin distinguir mayúsculas) | paso 13 | paso 13 | `netlify.toml` `X-Robots-Tag = "noindex"` | Netlify devuelve la cabecera configurada; con HTTP/2 en minúsculas, por eso `grep -i` | yes |
| `max-age=31536000, immutable` y `must-revalidate` | pasos 13 y 14 | paso 13 | `netlify.toml` del paso 8 (valor exacto) | Netlify devuelve el `Cache-Control` configurado | yes |
| `"boletin"` | paso 14 | paso 14 | `name="boletin"` del paso 7 | `npx --yes netlify-cli@27.22.0 api listSiteForms` imprime el JSON de la API con `"name": "boletin"` | yes |
| `form-name` | paso 14 | paso 14 | `<input type="hidden" name="form-name" value="boletin">` del paso 7 | el HTML publicado conserva ese campo (Netlify puede quitar `data-netlify` al procesar el formulario, por eso no se busca ese atributo) | yes |

---

## 20. Acceptance Gate, Risks & Decision Log

### 20.1 Global acceptance gate

El proyecto está **terminado** cuando cada comando de abajo sale 0 desde la raíz del repo, y no antes.

```bash
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci                                  # expect: exit 0; instala exactamente package-lock.json
node scripts/verificar.mjs todo                                            # expect: una línea OK por grupo, ninguna FALLA; exit 0
node --check public/assets/js/site.js                                      # expect: exit 0
node scripts/probar-navegador.mjs --boletin                                # expect: ninguna FALLA; exit 0
du -sk public | awk '$1 < 130000 {ok=1} END {exit !ok}'                    # expect: exit 0 (public/ < ~130 MB)
test "$(curl -s -o /dev/null -w '%{http_code}' https://amiac-rediseno.netlify.app/)" = 200        # expect: exit 0 (el artefacto publicado corre)
curl -sI https://amiac-rediseno.netlify.app/ | tr -d '\r' | grep -qi '^x-robots-tag: noindex'     # expect: exit 0
npx --yes netlify-cli@27.22.0 api listSiteForms --data '{"site_id":"ff6ef1e8-1a63-49e1-99bd-94099e3534ae"}' | grep -q '"boletin"'   # expect: exit 0
test "$(git tag -l 'paso-*' | wc -l)" -eq 15                               # expect: exit 0 (paso-00 … paso-14)
```

Todas las expectativas son propiedades; el único número es el de etiquetas, contado del diseño: el
Bootstrap crea `paso-00` y cada uno de los 14 pasos crea una más (15). Ningún comando de este gate
pasa por "salir distinto de 0".

Además, estas comprobaciones manuales, una vez antes de dar por cerrado:

- [ ] Cada paso de §9 tiene su etiqueta (`git tag -l 'paso-*'` lista `paso-00` a `paso-14`); el repositorio lo creó el Bootstrap de §10.
- [ ] Cada archivo de *Files that must be committed* (§10) está versionado y no ignorado, **una ruta por
      comando** y con el código exacto (`git check-ignore -q`: 1 = no ignorado; 128 = error de uso, que
      hace fallar la línea):

```bash
git ls-files --error-unmatch package.json && { git check-ignore -q package.json; test $? -eq 1; }   # expect: exit 0
git ls-files --error-unmatch package-lock.json && { git check-ignore -q package-lock.json; test $? -eq 1; }   # expect: exit 0
git ls-files --error-unmatch .nvmrc && { git check-ignore -q .nvmrc; test $? -eq 1; }   # expect: exit 0
git ls-files --error-unmatch .gitignore && { git check-ignore -q .gitignore; test $? -eq 1; }   # expect: exit 0
git ls-files --error-unmatch CLAUDE.md && { git check-ignore -q CLAUDE.md; test $? -eq 1; }   # expect: exit 0
git ls-files --error-unmatch AGENTS.md && { git check-ignore -q AGENTS.md; test $? -eq 1; }   # expect: exit 0
git ls-files --error-unmatch .claude/settings.json && { git check-ignore -q .claude/settings.json; test $? -eq 1; }   # expect: exit 0
git ls-files --error-unmatch scripts/verificar.mjs && { git check-ignore -q scripts/verificar.mjs; test $? -eq 1; }   # expect: exit 0
git ls-files --error-unmatch scripts/copiar-fuentes.mjs && { git check-ignore -q scripts/copiar-fuentes.mjs; test $? -eq 1; }   # expect: exit 0
git ls-files --error-unmatch scripts/optimizar-imagenes.mjs && { git check-ignore -q scripts/optimizar-imagenes.mjs; test $? -eq 1; }   # expect: exit 0
git ls-files --error-unmatch public/assets/fonts/inter-latin-400-normal.woff2 && { git check-ignore -q public/assets/fonts/inter-latin-400-normal.woff2; test $? -eq 1; }   # expect: exit 0
git ls-files --error-unmatch blueprints/amiac-terminar-sitio/blueprint.md && { git check-ignore -q blueprints/amiac-terminar-sitio/blueprint.md; test $? -eq 1; }   # expect: exit 0
```

- [ ] El `.gitignore` estaba antes del primer commit: `git log --diff-filter=A --format=%s -- .gitignore | tail -n 1` imprime `Estado inicial del sitio AMIAC antes de terminarlo`.
- [ ] Byte-exact (§19.6): cada fila dice `Both confirmed: yes`.
- [ ] El Bootstrap de §10 se volvió a correr completo sobre el repo ya construido, **salió 0** en cada línea, `npm ls --depth=0` sigue listando las cuatro devDependencies y `git status --porcelain` no imprime nada.
- [ ] Cross-artifact (§19.6): cada fila dice `Compared: yes`, y los gates de arriba corrieron desde la raíz con el bundle presente.
- [ ] §9.1 no aplica (no es migración).
- [ ] Ningún no-objetivo de §1 se construyó; `noindex` y `meta.vistaPrevia` siguen activos.
- [ ] Este proyecto no tiene variables de entorno en producción (§10).
- [ ] Flujos críticos de §13 en producción: una suscripción de prueba real con un correo propio en https://amiac-rediseno.netlify.app aparece en Netlify → Forms → `boletin` (y se borra después).
- [ ] Pase solo con teclado, una pasada con NVDA y zoom al 200% (§15).
- [ ] Rastreo de errores: NOT APPLICABLE (§16).
- [ ] Un rollback se hizo una vez a propósito: en Netlify → Deploys se publicó el deploy anterior y luego se regresó al actual (cuando ya existan dos deploys).
- [ ] Con permiso explícito del usuario: `gh auth switch -h github.com -u Isacc-Cabrera`, `git push origin main --tags`, comprobar `test "$(git ls-remote origin refs/heads/main | cut -f1)" = "$(git rev-parse main)"` y `gh auth switch -h github.com -u isacc-otium` (sube los commits y etiquetas de los pasos 12-14, creados después del push del paso 12).

**No se ignora ninguna advertencia.**

### 20.2 Risk register

| Risk | Likelihood | Impact | Early signal | Mitigation |
|---|---|---|---|---|
| El importador no lee el HTML real de amiac.org (solo se probó con ejemplos) | H | H | `verificar.mjs contenido` falla o el importador reporta 0 académicos | Paso 9: ajustar solo `leer*()` leyendo el HTML real con `curl`; máximo 3 intentos; después detenerse y avisar, sin inventar contenido (constructor) |
| amiac.org bloquea la carga de imágenes desde otro dominio antes del paso 9 | M | L | fotos sin cargar en la vista previa local | Las iniciales y el logo cubren el hueco; la prueba bloquea hosts externos de todos modos; el paso 9 copia todo a `public/` |
| Netlify Forms no registra el formulario | M | H | `listSiteForms` sin `"boletin"` en el paso 14 | El `<form>` está en el HTML estático; el paso 13 pide activar Form detection antes del deploy; si falta, activar y volver a publicar (usuario) |
| La cuenta activa de gh es la de Otium | H | H | `gh auth status` muestra `isacc-otium` al empezar el paso 12 | `gh auth switch` a `Isacc-Cabrera` dentro del paso 12, Verify con esa cuenta, regreso en el Checkpoint y ante cualquier falla; `gh auth switch` está en `ask` |
| Peso del repo por fotos importadas | M | M | `du -sk public` cerca de 100 000 KB | Gate del paso 11; los videos no se copian; WebP de 800px |
| Videos dependen de amiac.org | H | M | videos que no cargan en el diálogo de evento | No-objetivo explícito; en la lista de lanzamiento |
| Chrome del sistema ausente o sin encontrar por Playwright | L | H | `probar-navegador.mjs` falla con "Chromium distribution 'chrome' is not found" | Plan B: con permiso del usuario, `npx playwright install chromium` (misma versión 1.65.1) y quitar `channel: "chrome"` de `probar-navegador.mjs`; registrar el cambio en §20.3 (constructor) |
| Desborde horizontal preexistente a 375px | M | M | el primer `probar-navegador.mjs` del paso 1 lo reporta | Paso 1 lo corrige en `styles.css` en ese mismo paso |
| Contenido real mayor que el presupuesto (data.js > 300 KB o webp > 150 KB) | L | M | `verificar.mjs presupuesto` en los pasos 9 y 10 | Detenerse y consultar al usuario; no cambiar límites ni calidades por cuenta propia |
| El credential helper de git no usa la cuenta `Isacc-Cabrera` para el push | L | M | `git push origin --tags` pide credenciales o responde 403 | Detenerse, regresar la cuenta a `isacc-otium` y pedir al usuario que corra `gh auth setup-git` |

### 20.3 Decision log

| # | Decision | Rejected alternative | Why | Would reverse if |
|---|---|---|---|---|
| 1 | npm como gestor de paquetes | pnpm (default del track ts-node) | Convención fijada por el usuario; cuatro devDependencies no justifican otro gestor | El repo crece a varios paquetes o workspaces |
| 2 | Etiquetas `paso-NN` y commits `paso NN (E#-T#): …` | `step-NN-slug` del template | Convención del repo: todo en español; el id de tarea va en el mensaje para el protocolo de reanudación | Se adopte una convención en inglés en el repo |
| 3 | El JavaScript que retira esqueletos (paso 3) va antes del marcado de esqueletos (paso 4) | Orden pedido originalmente (marcado primero, sin probar en el paso 3) | Con el orden original, los gates de navegador de los pasos 1 y 2 quedaban en rojo entre el 3 y el 4 (rompe §9 regla 9) | Nunca: el orden nuevo no tiene costo |
| 4 | Bootstrap con `cp -Rn … || true` + `.gitignore` sobrescrito; `paso-00` solo si no existe; `test -d .git || git init -b main` | `cp -R` y `git tag -f paso-00` del plan original | Re-ejecutar el Bootstrap no debe revertir archivos ni mover la etiqueta de rollback; el `.gitignore` original sí debía reemplazarse antes del primer commit | Nunca dentro de este cambio |
| 5 | `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1` como prefijo de `npm install`/`npm ci` | `npm install` a secas | Garantiza que no se descarguen navegadores si el paquete intentara hacerlo; inofensivo si no | Se decida usar el Chromium de Playwright (plan B) |
| 6 | `probar-navegador.mjs` bloquea todo host que no sea 127.0.0.1 | Dejar que las imágenes vengan de amiac.org | Prueba determinista y sin red; antes del paso 9 las fotos externas solo generarían ruido | Se necesite probar recursos externos |
| 7 | `netlify.toml` sustituye la regla `/assets/*` por reglas por carpeta | Conservar `/assets/*` y añadir las nuevas | Netlify combina los valores de todas las reglas que coinciden: las fuentes tendrían dos `Cache-Control` | Netlify cambie a "la regla más específica gana" |
| 8 | La comprobación en vivo busca `form-name` y `listSiteForms`, no `data-netlify="true"` | Buscar `data-netlify="true"` en el HTML publicado | Con Form detection activa, Netlify puede quitar ese atributo al procesar el formulario; `listSiteForms` prueba el registro | Se confirme que Netlify conserva el atributo |
| 9 | `presupuesto` también en los Verify de los pasos 6 y 9 | Solo en el paso 10 | Falla rápido: el AVIF y el `data.js` se miden en el paso que los crea | Nunca |
| 10 | `--boletin` prueba también el camino de error (500 simulado) | Solo el éxito | El mensaje de error con el correo de contacto es parte del delta aprobado | Nunca |
| 11 | Serializar con `FormData.prototype.forEach` + `encodeURIComponent` | `URLSearchParams(new FormData())` | Es sintaxis ES5 y funciona en todos los navegadores actuales | Se abandone ES5 |
| 12 | `conImagen` precarga sin `loading="lazy"` | `lazy` en todas las imágenes de site.js | Una `new Image()` fuera del DOM con `lazy` nunca carga; `lazy` solo en imágenes insertadas en el DOM (galería, historia) | Se cambie `conImagen` a insertar la imagen antes de cargar |
| 13 | Sin linter: `node --check` + 6 patrones ES5 en `verificar.mjs html` | ESLint con `ecmaVersion: 5` | El repo no tiene linter y la convención es no añadir dependencias sin necesidad | El equipo crece o aparecen errores que los patrones no detectan |
| 14 | Dos épicas de 7 pasos | Seis épicas del plan original | La regla de conteo del template permite exactamente 2 épicas con 14 pasos | Nunca con 14 pasos |
| 15 | Mensajes del boletín en texto blanco sobre `--exito`/`--error` | Texto de color sobre el panel `--tinte` | `--exito` sobre `--tinte` da 4.31:1 (no AA) | Cambie el fondo del panel |
| 16 | El emblema lleva `loading="lazy"` también en `eventos.html`, donde está arriba | `fetchpriority` en esa página | Decisión del usuario; Chrome carga de inmediato las imágenes `lazy` visibles | Una medición de LCP en eventos lo desaconseje |
| 17 | El respaldo del Aviso de Privacidad pasa del HTML a `site.js` | Dejar el párrafo estático junto al esqueleto | El contenedor necesita esqueleto como los demás; el sitio ya depende de JS para encabezado y pie | Se pida que el sitio funcione sin JS |
| 18 | Verify del paso 12 con la cuenta personal activa; el regreso a `isacc-otium` va en el Checkpoint | Regresar la cuenta al final del Do | El repo es privado: con `isacc-otium` activa, `gh repo view` y `git ls-remote` no lo ven | Se use un token explícito por comando |
| 19 | Commits vacíos (`--allow-empty`) en los Checkpoints de los pasos 12 y 13 | Hacer que esos pasos editen un archivo | No cambian archivos del repo; la etiqueta igual debe existir para el rollback y para §20.1 | Nunca |
| 20 | Sin CSP | `Content-Security-Policy` estricta | Exigiría quitar los `style=""` en línea del HTML existente; fuera del delta | Lanzamiento en el dominio definitivo |
| 21 | Borrar de `public/img` los jpg/jpeg/png originales tras generar sus `.webp`, y límite de `public/` en 130 MB (paso 11) | Límite de 100 MB con todo dentro; PDF enlazados a amiac.org | Decisión del usuario el 2026-11-30: tras importar, `public/` pesaba ~170 MB (≈111 MB de PDF en `uploads/`, ≈51 MB de originales que el sitio ya no pide porque `meta.webp` es `true`). Sin originales queda en ~123 MB con todos los PDF propios. `verificar html` acepta el `.webp` hermano cuando `meta.webp` es `true` | Se comprimen los PDF o se mueven a almacenamiento externo |
| 22 | Los gates en vivo de Cache-Control aceptan la coma con o sin espacio (`grep -Eq 'max-age=31536000, ?immutable'`) y buscan `max-age=3600` como valor completo | Comparar el texto literal con ", " y contar `3600` como subcadena | En el deploy del 2026-11-30 Netlify sirvió `public,max-age=31536000,immutable` (sin espacios) y `31536000` contiene `3600`: los gates originales fallaban con la cabecera correcta | Netlify vuelva a servir las cabeceras con espacios (el patrón nuevo acepta ambas) |

### 20.4 What to build next

1. **Lanzamiento en el dominio definitivo** (quitar `noindex` y vista previa, redirecciones, DNS) — cuando el Consejo Directivo apruebe.
2. **Conectar el repo a Netlify** con un build que no instale devDependencies — cuando haya más de un mantenedor.
3. **Alojar los videos** fuera de amiac.org — antes del cambio de dominio.
4. **Sección "¿Cómo ser parte?"** — cuando AMIAC entregue el proceso de ingreso.
5. **CSP y analítica sin cookies** — en el lanzamiento definitivo.

---

*Fin del blueprint. El orden de construcción es §9. Detente cuando §20.1 esté en verde.*
