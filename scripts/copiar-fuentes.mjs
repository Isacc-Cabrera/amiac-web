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
