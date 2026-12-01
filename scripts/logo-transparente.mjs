/*
 * Genera public/assets/img/logo-transparente.png a partir de public/assets/img/logo.png.
 * Quita el fondo claro que toca los bordes de la imagen (relleno desde las orillas), así no se
 * borran los brillos plateados del interior del emblema. El borde del recorte se suaviza con alfa
 * parcial para que no quede dentado.
 *
 *   node scripts/logo-transparente.mjs
 */
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ORIGEN = path.join(RAIZ, "public/assets/img/logo.png");
const DESTINO = path.join(RAIZ, "public/assets/img/logo-transparente.png");
const FONDO = 232; // canal mínimo para considerar un píxel "fondo claro"
const SUAVE = 200; // entre SUAVE y FONDO el píxel vecino al fondo queda semitransparente
const TEXTO = 0.7; // desde este alto relativo empieza la palabra AMIAC (debajo del listón "50 AÑOS")

const { data, info } = await sharp(ORIGEN).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: an, height: al } = info;
const claro = (i) => Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);

const fondo = new Uint8Array(an * al);
const pila = [];
for (let x = 0; x < an; x++) pila.push(x, (al - 1) * an + x);
// Huecos encerrados de las letras "AMIAC" (franja inferior, sin plateado): también son fondo.
for (let y = Math.round(al * TEXTO); y < al; y++) for (let x = 0; x < an; x++) if (claro(y * an + x) >= FONDO) pila.push(y * an + x);
for (let y = 0; y < al; y++) pila.push(y * an, y * an + an - 1);
while (pila.length) {
  const i = pila.pop();
  if (fondo[i] || claro(i) < FONDO) continue;
  fondo[i] = 1;
  const x = i % an, y = (i / an) | 0;
  if (x > 0) pila.push(i - 1);
  if (x < an - 1) pila.push(i + 1);
  if (y > 0) pila.push(i - an);
  if (y < al - 1) pila.push(i + an);
}

let quitados = 0;
for (let i = 0; i < an * al; i++) {
  if (fondo[i]) { data[i * 4 + 3] = 0; quitados++; continue; }
  const x = i % an, y = (i / an) | 0;
  const vecinoFondo = (x > 0 && fondo[i - 1]) || (x < an - 1 && fondo[i + 1]) || (y > 0 && fondo[i - an]) || (y < al - 1 && fondo[i + an]);
  const c = claro(i);
  if (vecinoFondo && c > SUAVE) data[i * 4 + 3] = Math.round(255 * (FONDO - c) / (FONDO - SUAVE));
}

await sharp(data, { raw: { width: an, height: al, channels: 4 } }).png({ compressionLevel: 9 }).toFile(DESTINO);
console.log(`logo-transparente.png ${an}x${al}: ${quitados} píxeles de fondo (${(100 * quitados / (an * al)).toFixed(1)} %)`);
