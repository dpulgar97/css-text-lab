# Plan SEO 001: Crawlability (`robots.txt`, `sitemap.xml` multilingüe), dominio por entorno y página `404` real

- **ID:** `SEO-001`
- **Prioridad:** `CRITICAL` / `HIGH`
- **Categoría:** `Technical SEO` (Crawlability & Indexation)
- **Base commit:** `998d3b3`
- **Archivos afectados:**
  - `src/config/site.js`
  - `.env.example` *(nuevo)*
  - `scripts/generate-seo-files.mjs` *(nuevo)*
  - `package.json`
  - `public/robots.txt` *(generado)*
  - `public/sitemap.xml` *(generado)*
  - `src/pages/NotFound.jsx` *(nuevo)*
  - `src/pages/NotFound.css` *(nuevo)*
  - `src/App.jsx`
  - `src/pages/BlogArticle.jsx`
  - `src/language/en.json`, `src/language/es.json`, `src/language/pt.json`

---

## Problema y evidencia

1. **Ausencia de `robots.txt` y `sitemap.xml`:**
   `public/` únicamente contiene `vite.svg`. No existe `public/robots.txt` para indicar directivas de rastreo ni `public/sitemap.xml` para exponer las rutas indexables (`en`, `es`, `pt` + los 6 artículos).

2. **Dominio y correo de marcador de posición fijos en código (`src/config/site.js:1-6`):**
   ```js
   export const SITE_CONFIG = {
     name: 'Typography Tool',
     url: 'https://tusioweb.com',
     email: 'tu-email@domain.com',
     supportedLanguages: ['en', 'es', 'pt'],
   };
   ```
   Sin variables de entorno (`VITE_SITE_URL`, `VITE_CONTACT_EMAIL`), los enlaces canónicos, `hreflang`, `robots.txt` y `sitemap.xml` quedarían acoplados a `tusioweb.com`.

3. **Soft 404 en rutas inexistentes y slugs de blog inválidos (`src/App.jsx:76` y `src/pages/BlogArticle.jsx:21-23`):**
   - `src/App.jsx:76`: `<Route path="*" element={<Navigate to="/en" replace />} />` redirige cualquier URL inexistente a `/en` con estado HTTP `200` (el contenido de la home).
   - `src/pages/BlogArticle.jsx:21-23`: si `!article`, redirige con `<Navigate to={\`/${currentLang}/blog\`} replace />`.
   Para los buscadores, devolver contenido válido de otra página ante URLs rotas genera señales de **Soft 404**.

---

## Objetivo técnico exacto

### 1. Configuración por entorno (`src/config/site.js` y `.env.example`)
Actualizar `src/config/site.js`:

```js
const rawSiteUrl = import.meta.env?.VITE_SITE_URL || 'https://tusioweb.com';

export const SITE_CONFIG = {
  name: 'Typography Tool',
  url: rawSiteUrl.replace(/\/+$/, ''),
  email: import.meta.env?.VITE_CONTACT_EMAIL || 'tu-email@domain.com',
  supportedLanguages: ['en', 'es', 'pt'],
};
```

Crear `.env.example`:
```env
VITE_SITE_URL=https://tusioweb.com
VITE_CONTACT_EMAIL=tu-email@domain.com
```

### 2. Generador de `public/robots.txt` y `public/sitemap.xml` (`scripts/generate-seo-files.mjs`)
Crear `scripts/generate-seo-files.mjs` que importe `src/data/articles.js`, lea `process.env.VITE_SITE_URL || 'https://tusioweb.com'` (sin barra final) y genere:

- **`public/robots.txt`:**
  ```text
  User-agent: *
  Allow: /

  Sitemap: https://tusioweb.com/sitemap.xml
  ```
- **`public/sitemap.xml`:**
  Con `xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"` y `xmlns:xhtml="http://www.w3.org/1999/xhtml"`, incluyendo únicamente las **30 URLs canónicas indexables**:
  - 4 rutas estáticas (`''`, `'/blog'`, `'/contact'`, `'/privacy'`) × 3 idiomas (`en`, `es`, `pt`) = 12 URLs.
  - 6 artículos (`/blog/${article.slug}`) × 3 idiomas = 18 URLs, usando `article.date` como `<lastmod>`.
  - Cada `<url>` debe incluir los 4 `<xhtml:link rel="alternate" hreflang="..." href="..." />` (`en`, `es`, `pt` y `x-default` apuntando a `/en...`).

Añadir en `package.json`:
```json
"generate:seo": "node scripts/generate-seo-files.mjs"
```

### 3. Página `NotFound.jsx` con `noindex, nofollow`
Crear `src/pages/NotFound.jsx` y `src/pages/NotFound.css` (totalmente responsive para móvil y escritorio) usando `Navbar`, `Footer`, `<Helmet htmlAttributes={{ lang: currentLang }}>` con `<meta name="robots" content="noindex, nofollow" />`, un `<h1>` claro (`404`) y enlaces `<Link>` a `/${currentLang}` y `/${currentLang}/blog`.
- Añadir claves `notFound` (`title`, `heading`, `description`, `backHome`, `visitBlog`) en `src/language/{en,es,pt}.json`.
- En `src/App.jsx:76`: reemplazar `<Navigate to="/en" replace />` por `<NotFound />`.
- En `src/pages/BlogArticle.jsx:21-23`: cuando `!article`, renderizar `<NotFound />` en lugar de redirigir al listado del blog.

---

## Pasos ordenados

1. Actualizar `src/config/site.js` con soporte `VITE_SITE_URL` / `VITE_CONTACT_EMAIL` y crear `.env.example`.
2. Crear `scripts/generate-seo-files.mjs`, añadir `"generate:seo"` en `package.json` y ejecutar `pnpm run generate:seo` para generar `public/robots.txt` y `public/sitemap.xml`.
3. Añadir las traducciones `notFound` en `src/language/en.json`, `es.json` y `pt.json`.
4. Crear `src/pages/NotFound.jsx` y `src/pages/NotFound.css` (responsive en móviles `360px`–`768px` y escritorio).
5. Conectar `<NotFound />` en `src/App.jsx` (`path="*"`) y en `src/pages/BlogArticle.jsx` (`!article`).

---

## Límites de alcance (Out of Scope)

- No modificar el componente `<SeoHead />` ni las etiquetas `hreflang` de las páginas existentes (Plan `SEO-002`).
- No añadir JSON-LD (Plan `SEO-003`).
- No ejecutar `pnpm build` (`AGENTS.md` regla 4).

---

## Verificación

### Mecánica
- `pnpm run generate:seo` genera `public/robots.txt` y `public/sitemap.xml` sin errores.
- Contar etiquetas `<url>` en `public/sitemap.xml` (`grep -c "<url>" public/sitemap.xml` → `30`).
- `pnpm lint` pasa con `0` errores y `0` advertencias.

### Conductual
1. Visitar `/ruta-que-no-existe` y `/en/blog/slug-invalido`: debe renderizar la vista 404 con `<meta name="robots" content="noindex, nofollow">` y enlaces funcionales sin redirigir a `/en`.
2. Abrir `/robots.txt` y `/sitemap.xml` desde `pnpm dev` y comprobar formato válido.
3. *Nota de validación externa:* Tras desplegar en el dominio real, verificar `robots.txt`, envío del `sitemap.xml` y estado de indexación en **Google Search Console**.
