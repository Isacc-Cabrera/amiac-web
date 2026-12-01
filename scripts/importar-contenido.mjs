#!/usr/bin/env node
/**
 * Importa el contenido vigente de amiac.org y regenera public/assets/js/data.js.
 *
 *   node scripts/importar-contenido.mjs              -> solo datos (las imágenes se siguen leyendo de amiac.org)
 *   node scripts/importar-contenido.mjs --descargar  -> además copia imágenes y PDF a public/ y deja el sitio autónomo
 *   node scripts/importar-contenido.mjs --desde ./copia-html   -> lee los .html/.php de una carpeta local (pruebas)
 *
 * Requiere Node 18+ (fetch nativo). No usa dependencias.
 * El sitio actual guarda la información en atributos data-* de los botones "Ver más"/"Abrir";
 * este script lee esos atributos. Si cambia la estructura del sitio, ajustar las funciones leer*().
 */
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SALIDA = path.join(RAIZ, "public", "assets", "js", "data.js");
const ORIGEN = "https://amiac.org/";
const args = process.argv.slice(2);
const DESCARGAR = args.includes("--descargar");
const DESDE = args.includes("--desde") ? args[args.indexOf("--desde") + 1] : null;

const ENT = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ", aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", ntilde: "ñ", Aacute: "Á", Eacute: "É", Iacute: "Í", Oacute: "Ó", Uacute: "Ú", Ntilde: "Ñ", uuml: "ü", iquest: "¿", iexcl: "¡", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", hellip: "…" };
export function decodificar(s) {
  return String(s ?? "").replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => {
    if (e[0] === "#") return String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return e in ENT ? ENT[e] : m;
  });
}
const limpio = (s) => decodificar(s).replace(/<[^>]+>/g, " ").replace(/[ \t ]+/g, " ").replace(/ *\r?\n */g, "\n").trim();
const unaLinea = (s) => limpio(s).replace(/\s+/g, " ");

/** Devuelve las etiquetas de apertura <tag ...> con sus atributos, respetando comillas (los atributos pueden contener ">"). */
export function etiquetas(html, tag) {
  const out = [];
  const re = new RegExp("<" + tag + "\\b", "gi");
  let m;
  while ((m = re.exec(html))) {
    let i = m.index + m[0].length, attrs = {}, n = html.length;
    while (i < n) {
      while (i < n && /\s/.test(html[i])) i++;
      if (html[i] === ">" || (html[i] === "/" && html[i + 1] === ">")) break;
      let j = i;
      while (j < n && !/[\s=>]/.test(html[j])) j++;
      const nombre = html.slice(i, j).toLowerCase();
      while (j < n && /\s/.test(html[j])) j++;
      let valor = "";
      if (html[j] === "=") {
        j++;
        while (j < n && /\s/.test(html[j])) j++;
        const q = html[j];
        if (q === '"' || q === "'") { const k = html.indexOf(q, j + 1); valor = html.slice(j + 1, k < 0 ? n : k); j = k < 0 ? n : k + 1; }
        else { let k = j; while (k < n && !/[\s>]/.test(html[k])) k++; valor = html.slice(j, k); j = k; }
      }
      if (nombre) attrs[nombre] = decodificar(valor);
      i = j;
    }
    out.push({ attrs, inicio: m.index, fin: i });
  }
  return out;
}

async function pagina(ruta) {
  if (DESDE) return readFile(path.join(DESDE, ruta || "index.html"), "utf8");
  const r = await fetch(ORIGEN + ruta, { headers: { "user-agent": "amiac-web-importador" } });
  if (!r.ok) throw new Error(`${ruta || "/"} respondió ${r.status}`);
  return r.text();
}
async function intenta(ruta) { try { return await pagina(ruta); } catch (e) { console.warn("  aviso:", e.message); return ""; } }

/** Texto de la tarjeta que rodea a un botón: lo que muestra el sitio (más fiable que data-cargo). */
function textoTarjeta(html, pos, clase) {
  const antes = html.slice(Math.max(0, pos - 2500), pos);
  const re = new RegExp('class="[^"]*' + clase + '[^"]*"[^>]*>([\\s\\S]*?)</(?:p|h\\d|div)>', "gi");
  let m, ultimo = "";
  while ((m = re.exec(antes))) ultimo = m[1];
  return unaLinea(ultimo);
}

export function leerMiembros(...htmls) {
  const vistos = new Map();
  for (const html of htmls) {
    for (const b of etiquetas(html, "button")) {
      const a = b.attrs;
      if (!a["data-nombre"] || !/miembro/i.test(a["data-cargo"] || "")) continue;
      const num = parseInt((a["data-cargo"].match(/\d+/) || [])[0], 10);
      if (!num || vistos.has(num)) continue;
      vistos.set(num, { num, nombre: unaLinea(a["data-nombre"]), foto: a["data-foto"] || "", semblanza: limpio(a["data-historia"]) });
    }
  }
  return [...vistos.values()].sort((x, y) => y.num - x.num);
}

export function leerConsejo(html) {
  return etiquetas(html, "button").filter((b) => b.attrs["data-nombre"]).map((b) => ({
    nombre: textoTarjeta(html, b.inicio, "card-title") || unaLinea(b.attrs["data-nombre"]),
    cargo: textoTarjeta(html, b.inicio, "card-text") || unaLinea(b.attrs["data-cargo"]),
    foto: b.attrs["data-foto"] || "",
    semblanza: limpio(b.attrs["data-historia"]),
  }));
}

const json = (s, d) => { try { return JSON.parse(s); } catch { return d; } };
export function leerEventos(html) {
  return etiquetas(html, "button").filter((b) => b.attrs["data-nombreevento"]).map((b, i) => {
    const a = b.attrs;
    const f = /(\d{2})\/(\d{2})\/(\d{4})/.exec(a["data-fechaevento"] || "");
    const fecha = f ? `${f[3]}-${f[2]}-${f[1]}` : a["data-fechaevento"] || "";
    const fotos = (json(a["data-fotosevento"], {}).fotos || []);
    const cartel = fotos.find((x) => x.tipo === "I") || fotos[0];
    const v = (a["data-videoevento"] || "").trim();
    const esArchivo = /\.\w{2,4}$/.test(v);
    return {
      id: `${fecha}-${i}`,
      titulo: unaLinea(a["data-nombreevento"]),
      fecha,
      imagen: cartel ? "img/eventos/" + cartel.foto : "",
      video: esArchivo ? v.replace(/^https?:\/\/[^/]+\//, "") : "",
      youtube: v && !esArchivo ? v.replace(/^.*(?:v=|youtu\.be\/|embed\/)/, "").replace(/[?&].*$/, "") : "",
      resenia: limpio(a["data-reseniaevento"]),
      expositores: (json(a["data-expositoresarray"], {}).items || []).map((x) => ({ titulo: unaLinea(x.titulo), nombre: unaLinea(x.nombre), semblanza: limpio(x.semblanza) })),
      fotos: fotos.filter((x) => x.tipo !== "I").map((x) => "img/eventos/" + x.foto),
    };
  });
}

export function leerProximo(html) {
  const i = html.indexOf("carouselProximosEventosFade");
  if (i < 0) return null;
  const seg = html.slice(i, i + 4000);
  const titulo = /<p[^>]*>([\s\S]*?)<\/p>/i.exec(seg), fecha = /<h5[^>]*>([\s\S]*?)<\/h5>/i.exec(seg);
  if (!titulo) return null;
  return { titulo: unaLinea(titulo[1]).replace(/\s*-\s*AMIAC$/i, " AMIAC").replace(/^Sesion/, "Sesión"), fecha: fecha ? unaLinea(fecha[1]) : "Próximamente", imagen: "" };
}

export function leerAviso(html) {
  const cuerpo = (/<main[\s\S]*?<\/main>/i.exec(html) || /<body[\s\S]*<\/body>/i.exec(html) || [html])[0]
    .replace(/<(script|style|nav|footer|header)[\s\S]*?<\/\1>/gi, " ");
  return cuerpo.split(/<\/(?:p|h\d|li|div)>/i).map(unaLinea).filter((p) => p.length > 2 && !/^aviso de privacidad$/i.test(p));
}

async function existe(p) { try { await access(p); return true; } catch { return false; } }
async function descargar(rutas) {
  let ok = 0, fallo = 0;
  for (const ruta of [...new Set(rutas.filter(Boolean))]) {
    const destino = path.join(RAIZ, "public", ...ruta.split("/"));
    if (await existe(destino)) { ok++; continue; }
    try {
      const r = await fetch(ORIGEN + ruta.split("/").map(encodeURIComponent).join("/"));
      if (!r.ok) throw new Error(String(r.status));
      await mkdir(path.dirname(destino), { recursive: true });
      await writeFile(destino, Buffer.from(await r.arrayBuffer()));
      ok++;
    } catch (e) { fallo++; console.warn("  no se pudo descargar", ruta, e.message); }
  }
  console.log(`  archivos listos: ${ok}, con error: ${fallo}`);
  return fallo;
}

async function main() {
  const previo = (await readFile(SALIDA, "utf8")).replace(/^[\s\S]*?window\.AMIAC_DATA\s*=\s*/, "").replace(/;\s*$/, "");
  const D = JSON.parse(previo);
  console.log("Leyendo", DESDE || ORIGEN);
  const [inicio, academicos, eventos, asesor, aviso] = await Promise.all([intenta(""), intenta("academicos-miembros.php"), intenta("eventos.php"), intenta("consejo-asesor.html"), intenta("aviso-privacidad.html")]);

  const miembros = leerMiembros(academicos, inicio);
  if (miembros.length) D.miembros = miembros;
  const ev = leerEventos(eventos);
  if (ev.length) {
    const sinDatos = D.eventos.filter((e) => !ev.some((x) => x.fecha === e.fecha));
    D.eventos = [...ev, ...sinDatos].sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  }
  for (const c of D.consejos.directivo) {
    const lista = leerConsejo(await intenta(`consejo-directivo${c.periodo.slice(0, 4)}.html`));
    if (lista.length) c.integrantes = lista;
  }
  const as = leerConsejo(asesor);
  if (as.length) D.consejos.asesor = as;
  D.proximoEvento = leerProximo(inicio) || D.proximoEvento;
  const av = leerAviso(aviso);
  if (av.length) D.avisoPrivacidad = av;

  console.log(`  ${D.miembros.length} académicos, ${D.eventos.length} eventos, ${D.consejos.directivo.length} consejos directivos, ${D.consejos.asesor.length} asesores`);

  if (DESCARGAR) {
    console.log("Descargando imágenes y documentos a public/ ...");
    const rutas = [
      ...D.miembros.map((m) => m.foto), ...D.consejos.asesor.map((p) => p.foto), ...D.consejos.directivo.flatMap((c) => c.integrantes.map((p) => p.foto)),
      ...D.eventos.flatMap((e) => [e.imagen, ...e.fotos]),
      ...Object.values(D.documentos).flat().flatMap((g) => g.items.map((d) => d.url)),
      "img/historia/historia-amiac-02_orig.jpg", "img/historia/historia-amiac-03_orig.jpg", "img/historia/historia-amiac-06_orig.jpg",
    ];
    const fallos = await descargar(rutas);
    // Los videos (multimediaEventos/*.mp4) pesan demasiado para el repositorio: se siguen sirviendo desde amiac.org.
    D.eventos.forEach((e) => { if (e.video && !/^https?:/.test(e.video)) e.video = ORIGEN + e.video; });
    if (!fallos) D.meta.mediaBase = "";
    else console.warn("  Hubo descargas fallidas: se conserva mediaBase =", D.meta.mediaBase);
  }
  D.meta.origen = "importador";
  D.meta.actualizado = new Date().toISOString().slice(0, 10);
  await writeFile(SALIDA, "/* Contenido del sitio. Lo genera scripts/importar-contenido.mjs; no editar a mano. */\nwindow.AMIAC_DATA = " + JSON.stringify(D, null, 1) + ";\n");
  console.log("Listo:", path.relative(RAIZ, SALIDA));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e); process.exit(1); });
