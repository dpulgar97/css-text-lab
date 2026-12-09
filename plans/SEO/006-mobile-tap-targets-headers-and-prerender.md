# Plan SEO 006: Tap targets móviles, cabeceras HTTP de seguridad y estrategia de pre-renderizado

- **ID:** `SEO-006`
- **Prioridad:** `MEDIUM`
- **Categoría:** `Mobile SEO` + `Security Headers` + `Rendering / Audit`
- **Base commit:** `998d3b3`
- **Archivos afectados:**
  - `src/features/typograghy-tool/ViewportPreview.css`
  - `src/components/layout/Footer.css`
  - `src/pages/Blog.css`
  - `public/_headers` *(nuevo, para Cloudflare Pages / Netlify)*

---

## Problema y evidencia

1. **Objetivos táctiles (`tap targets`) inferiores a 44–48px en móvil (`SKILLS/SEO.md` líneas 303–319):**
   - `src/features/typograghy-tool/ViewportPreview.css:108, 361`: `.slider-step-btn` mide `32px × 32px` en escritorio y `36px × 36px` en móvil.
   - `src/components/layout/Footer.css:24`: `.footer-link` carece de padding vertical (`~21px` de alto táctil).
   - `src/pages/Blog.css:204-216`: `.article-toc-list a` carece de padding vertical (`~22px` de alto táctil).

2. **Ausencia de cabeceras HTTP de seguridad (`SKILLS/SEO.md` líneas 141–146):**
   No existe configuración de cabeceras (`Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`) en `public/_headers`.

3. **Renderizado SPA puro en cliente (`src/main.jsx`):**
   Las meta etiquetas dinámicas dependen de `react-helmet-async` tras hidratar en el navegador. Los buscadores modernos ejecutan JS, pero varios rastreadores y previsualizadores sociales no lo hacen; además, medir Lighthouse SEO y Agentic Browsing sobre la aplicación renderizada es parte obligatoria del flujo de `SKILLS/SEO.md` (líneas 14–23).

---

## Objetivo técnico exacto

### 1. Aumentar tap targets en móvil (`<= 768px`)
- **`src/features/typograghy-tool/ViewportPreview.css` (en `@media (max-width: 768px)`):**
  ```css
  .slider-step-btn {
    width: 44px;
    height: 44px;
  }
  ```
- **`src/components/layout/Footer.css`:**
  ```css
  .footer-link {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0.5rem 0.25rem;
    color: var(--text-muted);
    text-decoration: none;
    font-size: 0.875rem;
    transition: color 0.2s ease;
  }
  ```
- **`src/pages/Blog.css` (en `@media (max-width: 768px)`):**
  ```css
  .article-toc-list a {
    display: inline-block;
    padding: 0.5rem 0;
  }
  ```

### 2. Cabeceras de seguridad y caché (`public/_headers`)
Crear `public/_headers`:
```text
/*
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin

/sitemap.xml
  Content-Type: application/xml; charset=utf-8
  Cache-Control: public, max-age=3600

/robots.txt
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=3600
```
*(Si el despliegue final es en Vercel en lugar de Cloudflare Pages/Netlify, trasladar estas cabeceras a `vercel.json` en `headers` + rewrite SPA sin interceptar `/robots.txt` ni `/sitemap.xml`.)*

### 3. Guía de auditoría Lighthouse y pre-renderizado opcional
- Ejecutar **Lighthouse SEO** (Chrome DevTools MCP `lighthouse_audit` o Lighthouse CLI sobre `pnpm preview` / URL desplegada cuando el usuario autorice build/preview) para verificar que la puntuación SEO y los checks de Agentic Browsing pasan sin errores de tap targets, metadatos ni crawlability.
- **Opcional para fase posterior (solo si el tráfico orgánico / social lo requiere):** evaluar pre-renderizado estático (SSG) de las 30 rutas declaradas en `sitemap.xml` para entregar `<title>`, `<meta>`, `hreflang` y JSON-LD directamente en el HTML inicial sin esperar a JavaScript.

---

## Pasos ordenados

1. Actualizar los tamaños táctiles en `ViewportPreview.css`, `Footer.css` y `Blog.css`.
2. Crear `public/_headers` con las cabeceras de seguridad y `Content-Type` para `sitemap.xml` y `robots.txt`.
3. Verificar visualmente en móvil (`375px`) y escritorio (`1280px`) que no hay regresiones de diseño.

---

## Límites de alcance (Out of Scope)

- No instalar herramientas ni ejecutar `pnpm build` sin instrucción explícita del usuario (`AGENTS.md` regla 4).
- No añadir `public/llms.txt` ni WebMCP en esta fase: `SKILLS/SEO.md` (líneas 262–288) establece que `llms.txt` es opcional/experimental y no debe priorizarse por encima de crawlability, HTML semántico, metadatos precisos y contenido útil.

---

## Verificación

### Mecánica
- `pnpm lint` → `0` errores, `0` advertencias.

### Conductual y externa
1. En DevTools (modo dispositivo `375×667`), inspeccionar `.slider-step-btn`, `.footer-link` y `.article-toc-list a` y confirmar dimensiones táctiles `>= 44px` de altura/área interactiva.
2. *Validación externa pendiente tras despliegue:* ejecutar Lighthouse SEO (esperando 95–100 en checks técnicos) y comprobar cabeceras HTTP con `curl -I` sobre el dominio en producción.
