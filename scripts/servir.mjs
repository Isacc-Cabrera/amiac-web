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
