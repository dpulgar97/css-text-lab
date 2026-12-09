# Plan SEO 003: Datos estructurados (JSON-LD) fieles al contenido visible

- **ID:** `SEO-003`
- **Prioridad:** `MEDIUM` / `HIGH`
- **Categoría:** `Structured Data` (Schema.org)
- **Base commit:** `998d3b3`
- **Dependencias:** Requiere `SeoHead.jsx` de `SEO-002` (o integrarse en `<Helmet>`).
- **Archivos afectados:**
  - `src/utils/structuredData.js` *(nuevo)*
  - `src/pages/Home.jsx`
  - `src/pages/Blog.jsx`
  - `src/pages/BlogArticle.jsx`
  - `src/language/en.json`, `src/language/es.json`, `src/language/pt.json` *(etiquetas de breadcrumbs si no existen)*

---

## Problema y evidencia

- El proyecto no incluye ningún bloque `<script type="application/ld+json">` en sus páginas.
- Hay contenido directamente elegible y visible en pantalla que se beneficia de Schema.org explícito:
  - En `Home.jsx`: la herramienta web gratuita (`WebApplication`) y las 5 preguntas frecuentes de `FAQ.jsx` (`FAQPage`).
  - En `Blog.jsx`: colección editorial (`CollectionPage` + `BreadcrumbList`).
  - En `BlogArticle.jsx`: artículos técnicos con fecha de publicación (`BlogPosting` + `BreadcrumbList`).
- Siguiendo `SKILLS/SEO.md` (líneas 254–261): **describir únicamente contenido visible y veraz**, usar los tipos más específicos aplicables, mantener `@id` y URLs absolutas consistentes, y recordar que validar sintaxis no garantiza *rich results* automáticos.

---

## Objetivo técnico exacto

### 1. Crear `src/utils/structuredData.js`
```js
import { SITE_CONFIG } from '../config/site';

export const buildHomeStructuredData = ({ lang, title, description, faqs = [] }) => {
  const pageUrl = `${SITE_CONFIG.url}/${lang}`;

  const graph = [
    {
      '@type': 'WebSite',
      '@id': `${SITE_CONFIG.url}/#website`,
      url: SITE_CONFIG.url,
      name: SITE_CONFIG.name,
      inLanguage: SITE_CONFIG.supportedLanguages,
    },
    {
      '@type': 'WebApplication',
      '@id': `${pageUrl}#app`,
      name: SITE_CONFIG.name,
      url: pageUrl,
      description,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires JavaScript',
      inLanguage: lang,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      isPartOf: {
        '@id': `${SITE_CONFIG.url}/#website`,
      },
    },
  ];

  if (Array.isArray(faqs) && faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
};

export const buildBlogStructuredData = ({ lang, title, description, homeLabel, blogLabel }) => {
  const homeUrl = `${SITE_CONFIG.url}/${lang}`;
  const blogUrl = `${homeUrl}/blog`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${blogUrl}#collection`,
        url: blogUrl,
        name: title,
        description,
        inLanguage: lang,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${blogUrl}#breadcrumbs`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: homeLabel, item: homeUrl },
          { '@type': 'ListItem', position: 2, name: blogLabel, item: blogUrl },
        ],
      },
    ],
  };
};

export const buildArticleStructuredData = ({ lang, article, content, homeLabel, blogLabel }) => {
  const homeUrl = `${SITE_CONFIG.url}/${lang}`;
  const blogUrl = `${homeUrl}/blog`;
  const articleUrl = `${blogUrl}/${article.slug}`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${articleUrl}#article`,
        headline: content.title,
        description: content.preview,
        datePublished: article.date,
        dateModified: article.date,
        inLanguage: lang,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': articleUrl,
        },
        author: {
          '@type': 'Organization',
          name: SITE_CONFIG.name,
          url: SITE_CONFIG.url,
        },
        publisher: {
          '@type': 'Organization',
          name: SITE_CONFIG.name,
          url: SITE_CONFIG.url,
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${articleUrl}#breadcrumbs`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: homeLabel, item: homeUrl },
          { '@type': 'ListItem', position: 2, name: blogLabel, item: blogUrl },
          { '@type': 'ListItem', position: 3, name: content.title, item: articleUrl },
        ],
      },
    ],
  };
};
```

### 2. Conectar en `Home.jsx`, `Blog.jsx` y `BlogArticle.jsx`
- En `Home.jsx`: leer `const rawFaqs = t('faq.questions', { returnObjects: true });` y pasar `jsonLd={[buildHomeStructuredData({ lang: currentLang, title, description, faqs })]}` a `<SeoHead />` (memorizado con `useMemo`).
- En `Blog.jsx`: pasar `jsonLd={[buildBlogStructuredData(...)]}` con `homeLabel={t('nav.tool')}` y `blogLabel={t('nav.blog')}`.
- En `BlogArticle.jsx`: pasar `jsonLd={[buildArticleStructuredData(...)]}` con los mismos labels traducidos.

---

## Pasos ordenados

1. Crear `src/utils/structuredData.js` con las tres funciones puras.
2. Integrar `buildHomeStructuredData` en `src/pages/Home.jsx` mediante `useMemo` y la prop `jsonLd` de `<SeoHead />`.
3. Integrar `buildBlogStructuredData` en `src/pages/Blog.jsx`.
4. Integrar `buildArticleStructuredData` en `src/pages/BlogArticle.jsx`.

---

## Límites de alcance (Out of Scope)

- No inventar `aggregateRating`, reseñas o precios no visibles en la interfaz (violaría `SKILLS/SEO.md` línea 258).
- No ejecutar `pnpm build`.

---

## Verificación

### Mecánica
- `pnpm lint` → `0` errores, `0` advertencias.
- `pnpm dlx react-doctor@latest --scope changed` limpio.

### Conductual
1. Inspeccionar el DOM renderizado en `/en`, `/es/blog` y `/es/blog/understanding-css-clamp` y verificar que `<script type="application/ld+json">` contiene JSON válido sin `undefined`.
2. *Nota de validación externa:* Tras desplegar, validar la salida renderizada en **Rich Results Test** (`https://search.google.com/test/rich-results`) y **Schema Markup Validator** (`https://validator.schema.org/`).
