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
import { versionesActuales } from "./versionar.mjs";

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
  const webp = (D.meta || {}).webp === true;
  for (let ruta of rutasDeMedios(D)) {
    /* Con meta.webp el sitio sirve el .webp hermano y los originales jpg/png pueden no estar en disco (decisión del usuario, paso 11). */
    if (webp && /^img\//.test(ruta) && /\.(jpe?g|png)$/i.test(ruta)) ruta = ruta.replace(/\.(jpe?g|png)$/i, ".webp");
    if (!existe("public/" + ruta)) f(`medio referenciado inexistente: public/${ruta}`);
  }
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
    const scripts = etiquetas(html, "script").map((s) => (s.attrs.src || "").split("?")[0]);
    /* Versión por contenido: cada enlace a styles.css, data.js y site.js lleva ?v=<hash actual> (scripts/versionar.mjs). */
    for (const [ruta, v] of Object.entries(versionesActuales())) {
      const usado = [...html.matchAll(new RegExp('(?:href|src)="' + ruta.replace(/[.]/g, "\\.") + '(\\?v=[0-9a-f]+)?"', "g"))];
      if (!usado.length) continue;
      if (usado.some((m) => m[1] !== "?v=" + v)) f(`${pagina}: ${ruta} sin ?v=${v} (corre node scripts/versionar.mjs)`);
    }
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
      const s = etiquetas(html, "script").find((x) => (x.attrs.src || "").split("?")[0] === src);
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
