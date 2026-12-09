# Plan SEO 004: Jerarquía de encabezados, `Breadcrumbs` y enlazado interno descriptivo

- **ID:** `SEO-004`
- **Prioridad:** `MEDIUM`
- **Categoría:** `On-Page SEO` & `Internal Linking`
- **Base commit:** `998d3b3`
- **Archivos afectados:**
  - `src/pages/Contact.jsx` y `src/pages/Contact.css`
  - `src/components/Breadcrumbs.jsx` *(nuevo)* y `src/components/Breadcrumbs.css` *(nuevo)*
  - `src/pages/Blog.jsx`
  - `src/pages/BlogArticle.jsx` y `src/pages/Blog.css`
  - `src/components/layout/Footer.jsx`
  - `src/language/en.json`, `src/language/es.json`, `src/language/pt.json`

---

## Problema y evidencia

1. **Salto de nivel en encabezados (`src/pages/Contact.jsx:32, 45`):**
   ```jsx
   <h1 className="contact-title">{t('contact.title')}</h1>
   ...
   <h3>{t('contact.emailTitle')}</h3>
   ```
   Se salta `<h2>` pasando directo de `<h1>` a `<h3>` (`SKILLS/SEO.md` líneas 190–210: *Logical hierarchy, don't skip levels*).

2. **Ausencia de Breadcrumbs visibles y enlace contextual a la herramienta (`src/pages/BlogArticle.jsx:42-44`):**
   Los artículos solo muestran un enlace `← Back to Blog`, sin navegación jerárquica (`Home / Blog / Artículo`) ni un enlace interno desde el artículo hacia la herramienta principal (`Clamp Generator` / `Unit Converter`).

3. **Anchor text genérico repetido (`src/pages/Blog.jsx:51-56`):**
   Todos los enlaces de tarjetas muestran únicamente `"Read Article →"`, lo cual es poco descriptivo para lectores de pantalla y rastreadores cuando hay múltiples tarjetas seguidas (`SKILLS/SEO.md` líneas 235–246).

4. **Footer con enlaces internos comentados (`src/components/layout/Footer.jsx:14-24`):**
   Solo enlaza a `Privacy Policy`, dejando fuera los enlaces directos a `Home`, `Blog` y `Contact`.

---

## Objetivo técnico exacto

### 1. Corregir jerarquía en `src/pages/Contact.jsx` y `Contact.css`
- Cambiar `<h3>{t('contact.emailTitle')}</h3>` (`Contact.jsx:45`) a `<h2>{t('contact.emailTitle')}</h2>`.
- Cambiar `.contact-details h3` (`Contact.css:70`) a `.contact-details h2`.

### 2. Crear `src/components/Breadcrumbs.jsx` y `Breadcrumbs.css` (responsive)
```jsx
import React from 'react';
import { Link } from 'react-router-dom';
import './Breadcrumbs.css';

const Breadcrumbs = ({ items }) => {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol className="breadcrumbs-list">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={item.label} className="breadcrumbs-item">
              {isLast || !item.to ? (
                <span aria-current="page" className="breadcrumbs-current">
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="breadcrumbs-link">
                  {item.label}
                </Link>
              )}
              {!isLast && (
                <span className="breadcrumbs-separator" aria-hidden="true">
                  /
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
```
- Añadir `flex-wrap: wrap` y tamaño táctil adecuado en `Breadcrumbs.css` para que funcione en pantallas de `320px` en adelante.
- Integrar `<Breadcrumbs items={[...]} />` en `BlogArticle.jsx` (y opcionalmente en `Blog.jsx`).

### 3. Mejorar anchor text y enlazado interno en `Blog.jsx`, `BlogArticle.jsx` y `Footer.jsx`
- En `Blog.jsx:51-56`: añadir `aria-label={`${t('blog.readArticle')}: ${content.title}`}` al `<Link className="article-card-link">`.
- En `BlogArticle.jsx`: añadir en el pie del artículo (junto a `backToBlog`) un enlace contextual hacia `/${currentLang}` con texto descriptivo traducido (`blog.tryToolCta`, ej. *"Try the CSS Clamp Generator & Unit Converter"* / *"Prueba el Generador CSS Clamp y Conversor"* / *"Experimente o Gerador CSS Clamp e Conversor"*).
- En `Footer.jsx:14-24`: habilitar enlaces internos visibles y rastreables hacia:
  - `/${currentLang}` (`t('nav.tool')`)
  - `/${currentLang}/blog` (`t('nav.blog')`)
  - `/${currentLang}/contact` (`t('nav.contact')`)
  - `/${currentLang}/privacy` (`t('footer.privacy')`)

---

## Pasos ordenados

1. Actualizar `<h3>` → `<h2>` en `src/pages/Contact.jsx` y `src/pages/Contact.css`.
2. Crear `src/components/Breadcrumbs.jsx` y `src/components/Breadcrumbs.css`.
3. Añadir la clave `blog.tryToolCta` en `src/language/{en,es,pt}.json`.
4. Integrar `<Breadcrumbs />` y el CTA hacia la herramienta en `src/pages/BlogArticle.jsx` (con estilos responsive en `Blog.css`), y añadir `aria-label` descriptivo en `src/pages/Blog.jsx`.
5. Actualizar `src/components/layout/Footer.jsx` para exponer los enlaces a Home, Blog, Contact y Privacy Policy.

---

## Límites de alcance (Out of Scope)

- No modificar `Navbar.jsx` ni el contenido de `articles.js` (Plan `SEO-005`).
- No ejecutar `pnpm build`.

---

## Verificación

### Mecánica
- `pnpm lint` → `0` errores, `0` advertencias.
- `pnpm dlx react-doctor@latest --scope changed` limpio.

### Conductual
1. En `/en/contact`, comprobar en DevTools que el árbol de encabezados es `h1` → `h2` sin saltos de nivel.
2. En `/es/blog/understanding-css-clamp` (móvil `375px` y escritorio `1280px`), comprobar que los breadcrumbs se ajustan sin desbordamiento horizontal y el CTA lleva a `/es`.
3. Verificar que los 4 enlaces del footer funcionan en EN, ES y PT con `<Link>` sin recargar la SPA.
