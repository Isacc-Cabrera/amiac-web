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
