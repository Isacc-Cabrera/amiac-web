/*
 * Pone ?v=<hash del contenido> en los enlaces a styles.css, data.js y site.js de las 5 páginas.
 * Así, cuando uno de esos archivos cambia, el navegador lo pide de nuevo en lugar de usar la copia
 * que guardó en caché (Cache-Control de una hora). Si el archivo no cambió, el hash tampoco.
 * Córrelo antes de cada publicación; `node scripts/verificar.mjs html` falla si quedó desactualizado.
 *
 *   node scripts/versionar.mjs
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLICO = path.join(RAIZ, "public");
export const VERSIONADOS = ["assets/css/styles.css", "assets/js/data.js", "assets/js/site.js"];
const PAGINAS = ["index.html", "academia.html", "comunidad.html", "eventos.html", "aviso-privacidad.html"];

/* { "assets/css/styles.css": "1a2b3c4d", … } con los primeros 8 hex del SHA-256 de cada archivo. */
export function versionesActuales() {
  const v = {};
  for (const ruta of VERSIONADOS) {
    v[ruta] = crypto.createHash("sha256").update(fs.readFileSync(path.join(PUBLICO, ruta))).digest("hex").slice(0, 8);
  }
  return v;
}

function versionar() {
  const v = versionesActuales();
  for (const pagina of PAGINAS) {
    const archivo = path.join(PUBLICO, pagina);
    const antes = fs.readFileSync(archivo, "utf8");
    let html = antes;
    for (const ruta of VERSIONADOS) {
      const re = new RegExp('((?:href|src)=")' + ruta.replace(/[.]/g, "\\.") + '(?:\\?v=[0-9a-f]+)?"', "g");
      html = html.replace(re, "$1" + ruta + "?v=" + v[ruta] + '"');
    }
    if (html !== antes) fs.writeFileSync(archivo, html);
    console.log((html !== antes ? "actualizada " : "sin cambios  ") + pagina);
  }
  for (const ruta of VERSIONADOS) console.log(`${ruta}?v=${v[ruta]}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) versionar();
