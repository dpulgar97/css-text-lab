# Plan SEO 005: Calidad de contenido (eliminar `Lorem ipsum`) y localización de fechas legales

- **ID:** `SEO-005`
- **Prioridad:** `HIGH`
- **Categoría:** `Content Usefulness & Quality`
- **Base commit:** `998d3b3`
- **Archivos afectados:**
  - `src/data/articles.js`
  - `src/pages/PrivacyPolicy.jsx`
  - `src/policies.md` *(eliminar o mover fuera de `src/`)*

---

## Problema y evidencia

1. **Texto de relleno `Lorem ipsum` en los 6 artículos (`src/data/articles.js`):**
   Cada una de las **54 secciones** (6 artículos × 3 idiomas × 3 secciones) termina con frases de relleno en latín:
   - `"Lorem ipsum dolor sit amet, consectetur adipiscing elit..."`
   - `"Ut enim ad minim veniam, quis nostrud exercitation..."`
   - `"Duis aute irure dolor in reprehenderit..."`
   - `"Excepteur sint occaecat cupidatat non proident..."`
   - `"Nemo enim ipsam voluptatem..."` / `"Sed ut perspiciatis unde omnis..."`
   Publicar texto *Lorem ipsum* en rutas indexables perjudica la credibilidad del sitio, la experiencia de lectura y las señales de utilidad del contenido (`SKILLS/SEO.md` línea 31).

2. **Fecha en inglés fijo en `src/pages/PrivacyPolicy.jsx:14`:**
   ```js
   const lastUpdated = "January 15, 2025";
   ```
   En `/es/privacy` y `/pt/privacy` se renderiza la fecha en inglés en lugar de formatearse con el locale del idioma activo.

3. **Borrador con placeholders dentro de `src/` (`src/policies.md`):**
   Contiene `[Your Tool Name]`, `[yourwebsite.com]` y notas `//CUANDO TENGA ADSENSE`. Aunque no se importa en el bundle, conviene eliminarlo de `src/`.

---

## Objetivo técnico exacto

### 1. Reemplazar todo `Lorem ipsum` en `src/data/articles.js`
Para cada uno de los 6 artículos (`understanding-css-clamp`, `rem-vs-em-units`, `viewport-units-guide`, `typography-accessibility`, `css-logical-properties`, `variable-fonts-web`), en `en`, `es` y `pt`:
- Eliminar todas las oraciones en latín (`Lorem ipsum...`, `Ut enim...`, `Duis aute...`, `Excepteur sint...`, `Sed ut perspiciatis...`, `Nemo enim...`).
- Completar cada sección con **contenido técnico real, útil y específico** sobre tipografía CSS (ej.: cómo calcular la pendiente en `clamp()`, interacción con el zoom del navegador `WCAG 1.4.4`, diferencia entre `dvh`/`svh`/`lvh`, ejemplos reales con `margin-inline`, uso de `font-display: swap` y `font-variation-settings`), coherente en inglés, español y portugués.

### 2. Localizar `lastUpdated` en `src/pages/PrivacyPolicy.jsx`
Importar `formatArticleDate` de `../utils/date` y reemplazar la cadena fija:
```js
import { formatArticleDate } from '../utils/date';
...
const lastUpdated = formatArticleDate('2025-01-15', currentLang);
```

### 3. Limpiar `src/policies.md`
Eliminar `src/policies.md` (o moverlo a documentación interna fuera de `src/`).

---

## Pasos ordenados

1. Reescribir el cierre de las 54 secciones de `src/data/articles.js` eliminando por completo `Lorem ipsum` y aportando explicaciones técnicas reales en `en`, `es` y `pt`.
2. Actualizar `src/pages/PrivacyPolicy.jsx` para formatear `'2025-01-15'` con `formatArticleDate('2025-01-15', currentLang)`.
3. Eliminar `src/policies.md`.

---

## Límites de alcance (Out of Scope)

- No cambiar los `slug` ni los `id` de los artículos en `src/data/articles.js` para no romper URLs canónicas ni el `sitemap.xml`.
- No ejecutar `pnpm build`.

---

## Verificación

### Mecánica
- `grep -rniE "lorem ipsum|consectetur adipiscing|ut enim ad minim|duis aute irure|excepteur sint|sed ut perspiciatis|nemo enim" src/` debe devolver **0 coincidencias**.
- `pnpm lint` → `0` errores, `0` advertencias.

### Conductual
1. Leer un artículo en `/en/blog/understanding-css-clamp`, `/es/blog/rem-vs-em-units` y `/pt/blog/variable-fonts-web` y comprobar que el texto es 100% técnico, natural y sin relleno en latín.
2. Abrir `/es/privacy` y `/pt/privacy` y confirmar que la fecha de actualización aparece en español y portugués.
