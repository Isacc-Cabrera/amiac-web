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
3. Borra los originales, que el sitio ya no pide (decisión del 2026-11-30 para que `public/` quede bajo 130 MB):
   `find public/img -type f \( -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.png' \) -delete`
4. Actualiza la versión de los enlaces (data.js cambió, así que su `?v=` también):
   `node scripts/versionar.mjs`
5. Verifica.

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
