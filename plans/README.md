# Planes de mejora React (`css-text-lab`)

- **Commit base:** `6608be4`
- **Escaneo React Doctor (`v0.9.23`):** **48/100 (`Critical`)** — 2 errores, 11 advertencias en 8 archivos (de 28 analizados).
- **Linter (`oxlint 1.97.0`):** 0 errores, 2 advertencias (`Footer.jsx:9`, `ViewportPreview.jsx:38`).

---

## Orden de ejecución recomendado

| Orden | Plan | Severidad | Categoría | Dependencias | Estado |
| --- | --- | --- | --- | --- | --- |
| 1 | [001-clamp-state-and-rem-math.md](001-clamp-state-and-rem-math.md) | `HIGH` | Bugs + Performance | Ninguna | `COMPLETADO` |
| 2 | [002-scroll-cleanup-and-dead-code.md](002-scroll-cleanup-and-dead-code.md) | `HIGH` | Bugs + Routing | Ninguna | `COMPLETADO` |
| 3 | [003-replace-dangerously-set-inner-html.md](003-replace-dangerously-set-inner-html.md) | `HIGH` | Security + UI Bug | Ninguna (si se ejecuta tras `001`, evitar conflictos en `ViewportPreview.jsx`) | `COMPLETADO` |
| 4 | [004-accessibility-navbar-and-semantics.md](004-accessibility-navbar-and-semantics.md) | `HIGH` | Accessibility + Bugs | Recomendado tras `001` y `003` (comparte `ViewportPreview.jsx`) | `COMPLETADO` |
| 5 | [005-converter-validation-and-copy-component.md](005-converter-validation-and-copy-component.md) | `MEDIUM` | Maintainability + Bugs | Recomendado tras `001` (comparte `ClampGenerator.jsx`) | `COMPLETADO` |
| 6 | [006-keys-purity-seo-and-i18n-hygiene.md](006-keys-purity-seo-and-i18n-hygiene.md) | `MEDIUM` / `LOW` | Bugs + Maintainability + SEO | Recomendado tras `002`, `003` y `004` (comparte `Home.jsx` y `FAQ.jsx`) | `COMPLETADO` |

---

## Hallazgos revisados y descartados (Phase 3 — Vetting)

- **`react-doctor/duplicate-jsx-subtree` entre `src/pages/Contact.jsx:58-62` y `src/pages/Home.jsx:177-187`:**
  **Descartado como ruido incidental.** Ambos bloques son listas `<ul>` estáticas de 3 `<li><strong>...</strong></li>` con contenido editorial completamente distinto ("What to Include" en Contacto vs. "The Problem with Traditional Approaches" en Home). Extraer un componente compartido añadiría abstracción innecesaria sin beneficio de mantenibilidad.

---

## Oportunidades adicionales (Missed Opportunities)

Mejoras aditivas detectadas durante la auditoría que no figuran como defectos en los escáneres estáticos:

1. **Layout compartido con `<Outlet />` (`react-router-dom` v7):** En lugar de renderizar `<Navbar />` y `<Footer />` en cada página (`Home`, `Blog`, `BlogArticle`, `Contact`, `PrivacyPolicy`), crear un componente `<SiteLayout />` anidado bajo `/:lang` para evitar desmontar/remontar cabecera y pie entre navegaciones.
2. **Code-splitting (`React.lazy` + `Suspense`) y `ErrorBoundary` global:** Las rutas secundarias (`Blog`, `BlogArticle`, `Contact`, `PrivacyPolicy`) y el archivo `src/data/articles.js` (~358 líneas) se empaquetan hoy en el bundle inicial de `Home`. Envolver `<Routes>` con un `ErrorBoundary` y cargar las páginas secundarias con `React.lazy` mejoraría la resiliencia y el tiempo de carga inicial.
3. **Normalización de nombres de archivos/carpetas:** Corregir el typo `src/features/typograghy-tool/` → `src/features/typography-tool/` y `src/utils/convertions.js` → `src/utils/conversions.js` una vez completados los planes `001`–`006`.
4. **Tests unitarios con Vitest:** Añadir pruebas unitarias para `src/utils/clamp.js` y `src/utils/convertions.js` para blindar fórmulas matemáticas (`rem` vs `px`, divisores `0`, interceptos negativos).
