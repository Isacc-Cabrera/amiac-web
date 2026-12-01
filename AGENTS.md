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
