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
