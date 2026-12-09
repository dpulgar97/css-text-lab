# Planes de optimización SEO (`css-text-lab`)

- **Skill de referencia:** [SKILLS/SEO.md](../../SKILLS/SEO.md)
- **Commit base:** `998d3b3`
- **Estado técnico de partida:** `pnpm lint` (`0` errores, `0` advertencias), rutas multiidioma `en`/`es`/`pt`, `<html lang>` sincronizado y `<link rel="canonical">` sin dobles barras.

---

## Diagnóstico por área (`SKILLS/SEO.md`)

| Área | Estado actual | Brechas principales detectadas |
| --- | --- | --- |
| **Technical SEO (Crawl & Index)** | Deficiente | Sin `public/robots.txt`, sin `public/sitemap.xml`, dominio fijo `tusioweb.com` en `site.js` y rutas inválidas redirigidas con estado `200` (Soft 404). |
| **International SEO & Metadata** | Parcial | Solo `Home.jsx` tiene `hreflang` y Open Graph (con `og:*`/`twitter:*` fijos en inglés y sin `og:image`). `Blog`, `BlogArticle`, `Contact` y `PrivacyPolicy` carecen de `hreflang` y metadatos sociales. `index.html` tiene `<title>css-text-lab</title>` sin descripción fallback. |
| **Structured Data (JSON-LD)** | Ausente | 0 esquemas Schema.org (`WebApplication`, `FAQPage`, `CollectionPage`, `BlogPosting`, `BreadcrumbList`). |
| **On-Page & Internal Linking** | Mejorable | Salto `h1` → `h3` en `Contact.jsx`, sin breadcrumbs en `BlogArticle.jsx`, anchor text genérico `"Read Article →"` en `Blog.jsx` y enlaces del `Footer.jsx` comentados. |
| **Content Usefulness** | Crítico | 54 secciones en `src/data/articles.js` contienen texto de relleno `Lorem ipsum`; fecha estática en inglés en `PrivacyPolicy.jsx`. |
| **Mobile SEO & Headers** | Mejorable | Tap targets `< 44px` en `.slider-step-btn`, `.footer-link` y `.article-toc-list a`; sin `public/_headers` de seguridad. |
| **Agentic Browsing (`llms.txt` / WebMCP)** | Opcional / Diferido | Se priorizan primero crawlability, semántica, metadatos y contenido útil antes de evaluar `llms.txt` (según `SKILLS/SEO.md` líneas 262–288). |

---

## Orden de ejecución recomendado

| Orden | Plan | Prioridad | Categoría | Dependencias | Estado |
| --- | --- | --- | --- | --- | --- |
| 1 | [001-crawlability-robots-sitemap-and-404.md](001-crawlability-robots-sitemap-and-404.md) | `CRITICAL` / `HIGH` | Technical SEO | Ninguna | `COMPLETADO` |
| 2 | [002-unified-seo-head-hreflang-and-social.md](002-unified-seo-head-hreflang-and-social.md) | `HIGH` | International SEO + Metadata | Recomendado tras `SEO-001` (usa `SITE_CONFIG` y cubre `NotFound.jsx`) | `PENDIENTE` |
| 3 | [003-structured-data-json-ld.md](003-structured-data-json-ld.md) | `MEDIUM` / `HIGH` | Structured Data (JSON-LD) | Requiere `SeoHead.jsx` de `SEO-002` | `PENDIENTE` |
| 4 | [004-onpage-headings-breadcrumbs-and-internal-links.md](004-onpage-headings-breadcrumbs-and-internal-links.md) | `MEDIUM` | On-Page SEO + Internal Linking | Ninguna | `PENDIENTE` |
| 5 | [005-content-quality-remove-lorem-ipsum.md](005-content-quality-remove-lorem-ipsum.md) | `HIGH` | Content Quality | Ninguna | `PENDIENTE` |
| 6 | [006-mobile-tap-targets-headers-and-prerender.md](006-mobile-tap-targets-headers-and-prerender.md) | `MEDIUM` | Mobile SEO + Security Headers | Recomendado tras `SEO-001` (`robots.txt` / `sitemap.xml`) | `PENDIENTE` |

---

## Notas de validación y alcance

- **Sin garantías sintéticas de ranking:** Implementar estos planes corrige los controles técnicos, semánticos, de metadatos y de contenido según `SKILLS/SEO.md`, pero la indexación efectiva y la aparición de *rich results* dependen de los sistemas de Google y deben validarse posteriormente en **Google Search Console**, **Rich Results Test** y **Lighthouse SEO** sobre la URL desplegada.
- **Regla de `AGENTS.md`:** Ningún plan debe ejecutar `pnpm build` salvo indicación explícita del usuario.
