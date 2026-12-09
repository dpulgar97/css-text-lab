# Plan SEO 002: Componente unificado `SeoHead`, `hreflang` recíproco, Open Graph localizado y `index.html`

- **ID:** `SEO-002`
- **Prioridad:** `HIGH`
- **Categoría:** `International SEO` + `On-Page Metadata`
- **Base commit:** `998d3b3`
- **Archivos afectados:**
  - `src/components/SeoHead.jsx` *(nuevo)*
  - `src/pages/Home.jsx`
  - `src/pages/Blog.jsx`
  - `src/pages/BlogArticle.jsx`
  - `src/pages/Contact.jsx`
  - `src/pages/PrivacyPolicy.jsx`
  - `src/pages/NotFound.jsx` *(si `SEO-001` ya fue aplicado)*
  - `src/language/en.json`, `src/language/es.json`, `src/language/pt.json`
  - `index.html`
  - `public/favicon.svg` *(nuevo)*
  - `public/og-image.svg` *(nuevo, o `.png` 1200×630)*

---

## Problema y evidencia

1. **Ausencia de `hreflang` y metadatos sociales en 4 de 5 páginas:**
   - `src/pages/Blog.jsx:21-25`, `src/pages/BlogArticle.jsx:29-36`, `src/pages/Contact.jsx:20-24` y `src/pages/PrivacyPolicy.jsx:21-25` solo definen `<title>`, `<meta name="description">` y `<link rel="canonical">`.
   - Ninguna de ellas emite `<link rel="alternate" hrefLang="en|es|pt|x-default">` ni `og:*` / `twitter:*`. Según `SKILLS/SEO.md` (International SEO), cada versión idiomática debe enlazar recíprocamente a todas las variantes y a `x-default`.

2. **Metadatos sociales inconsistentes y `<meta name="keywords">` obsoleto en `src/pages/Home.jsx:45-70`:**
   - Líneas `45-48`: `<meta name="keywords" ...>` no aporta valor en Google Search.
   - Líneas `59-70`: `og:title`, `og:description`, `twitter:title` y `twitter:description` están fijos en inglés aunque la ruta sea `/es` o `/pt`.
   - Líneas `63-65`: en `/es` y `/pt`, `<meta property="og:locale:alternate" content="es_ES">` (o `pt_BR`) repite el mismo valor que `og:locale`, y falta `en_US` como alternativo.
   - Línea `68`: declara `twitter:card="summary_large_image"` sin `og:image` ni `twitter:image`.

3. **HTML estático genérico en `index.html:5-12`:**
   - `<title>css-text-lab</title>` y `<link rel="icon" href="/vite.svg" />` sin `<meta name="description">` inicial ni imagen social por defecto para scrapers que no ejecutan JavaScript.

---

## Objetivo técnico exacto

### 1. Crear `src/components/SeoHead.jsx`
```jsx
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { SITE_CONFIG } from '../config/site';

const OG_LOCALE_MAP = {
  en: 'en_US',
  es: 'es_ES',
  pt: 'pt_BR',
};

const SeoHead = ({
  lang = 'en',
  path = '',
  title,
  description,
  type = 'website',
  publishedTime,
  noindex = false,
  jsonLd = [],
}) => {
  const normalizedPath = path ? (path.startsWith('/') ? path : `/${path}`) : '';
  const canonicalUrl = `${SITE_CONFIG.url}/${lang}${normalizedPath}`;
  const ogLocale = OG_LOCALE_MAP[lang] || 'en_US';
  const alternateLocales = Object.entries(OG_LOCALE_MAP)
    .filter(([code]) => code !== lang)
    .map(([, locale]) => locale);
  const ogImageUrl = `${SITE_CONFIG.url}/og-image.svg`;

  return (
    <Helmet htmlAttributes={{ lang }}>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta
        name="robots"
        content={noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'}
      />

      {!noindex && <link rel="canonical" href={canonicalUrl} />}

      {!noindex &&
        SITE_CONFIG.supportedLanguages.map((code) => (
          <link
            key={code}
            rel="alternate"
            hrefLang={code}
            href={`${SITE_CONFIG.url}/${code}${normalizedPath}`}
          />
        ))}
      {!noindex && (
        <link
          rel="alternate"
          hrefLang="x-default"
          href={`${SITE_CONFIG.url}/en${normalizedPath}`}
        />
      )}

      <meta property="og:site_name" content={SITE_CONFIG.name} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={ogImageUrl} />
      <meta property="og:locale" content={ogLocale} />
      {alternateLocales.map((locale) => (
        <meta key={locale} property="og:locale:alternate" content={locale} />
      ))}
      {type === 'article' && publishedTime && (
        <meta property="article:published_time" content={publishedTime} />
      )}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImageUrl} />

      {jsonLd.map((schema, index) => (
        <script key={`ld-${index}`} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
};

export default SeoHead;
```

*(Nota: si se aplica tras `SEO-003` o con `react-doctor`, usar `@id` o `'@type'` de cada `schema` como `key` en lugar de `index`, por ejemplo `key={schema['@type'] || schema['@id'] || 'graph'}`.)*

### 2. Mover meta título/descripción de `Home.jsx` a i18n y migrar todas las páginas
- Añadir `home.metaTitle` y `home.metaDescription` en `src/language/{en,es,pt}.json`.
- Reemplazar `<Helmet>` directo por `<SeoHead>` en:
  - `Home.jsx` (`path=""`)
  - `Blog.jsx` (`path="/blog"`)
  - `BlogArticle.jsx` (`path={`/blog/${article.slug}`}`, `type="article"`, `publishedTime={article.date}`)
  - `Contact.jsx` (`path="/contact"`)
  - `PrivacyPolicy.jsx` (`path="/privacy"`)
  - `NotFound.jsx` (`noindex`)

### 3. Actualizar `index.html` y activos en `public/`
- Crear `public/favicon.svg` (monograma o icono tipográfico del proyecto) y `public/og-image.svg` (tarjeta social 1200×630 acorde al tema oscuro `#1A1A1A`).
- En `index.html`: reemplazar `<title>css-text-lab</title>` y `/vite.svg` por:
  ```html
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <meta name="theme-color" content="#1A1A1A" />
  <meta name="description" content="Free CSS clamp() generator and unit converter for developers. Generate responsive font-size values instantly with live preview." />
  <title>CSS Clamp Generator &amp; Unit Converter | Typography Tool</title>
  ```

---

## Pasos ordenados

1. Crear `public/favicon.svg` y `public/og-image.svg`.
2. Actualizar `index.html` con título, descripción fallback, `theme-color` y `/favicon.svg`.
3. Añadir `home.metaTitle` y `home.metaDescription` en `src/language/{en,es,pt}.json`.
4. Crear `src/components/SeoHead.jsx` (usando `key={schema['@type'] || 'graph'}` en `jsonLd`).
5. Reemplazar `<Helmet>` en `Home.jsx`, `Blog.jsx`, `BlogArticle.jsx`, `Contact.jsx`, `PrivacyPolicy.jsx` (y `NotFound.jsx` si existe) por `<SeoHead />`.

---

## Límites de alcance (Out of Scope)

- No generar todavía los esquemas JSON-LD concretos de cada página (se definen en `SEO-003`).
- No alterar textos editoriales de `articles.js` (Plan `SEO-005`).
- No ejecutar `pnpm build`.

---

## Verificación

### Mecánica
- `pnpm lint` → `0` errores, `0` advertencias.
- `pnpm dlx react-doctor@latest --scope changed` sin nuevas advertencias.

### Conductual
1. Navegar por `/es/blog`, `/pt/contact`, `/en/privacy` y `/es/blog/understanding-css-clamp`: inspeccionar `<head>` en DevTools y verificar que todas emiten `<link rel="canonical">`, los 4 `<link rel="alternate" hreflang="...">` y etiquetas `og:*` / `twitter:*` en el idioma activo sin duplicados.
2. Confirmar que `og:locale:alternate` nunca repite `og:locale` y que `<html lang="...">` coincide con la ruta.
