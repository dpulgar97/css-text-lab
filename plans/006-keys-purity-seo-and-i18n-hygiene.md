# Plan 006: Claves estables en listas, pureza en `Footer`, higiene SEO/i18n y limpieza de dependencias

- **ID:** `006`
- **Severidad:** `MEDIUM` / `LOW`
- **Categoría:** `Bugs` + `Maintainability`
- **Reglas:** `react-doctor/no-array-index-as-key` (6 ocurrencias), `oxlint react(purity)` (`Footer.jsx:9`), auditoría SEO/i18n/dependencias
- **Base commit:** `6608be4`
- **Archivos afectados:**
  - `src/components/FAQ.jsx`
  - `src/pages/Home.jsx`
  - `src/pages/BlogArticle.jsx`
  - `src/pages/Blog.jsx`
  - `src/pages/Contact.jsx`
  - `src/pages/PrivacyPolicy.jsx`
  - `src/components/layout/Footer.jsx`
  - `src/components/layout/LanguageRoute.jsx`
  - `src/config/site.js` *(nuevo)*
  - `src/utils/date.js` *(nuevo)*
  - `src/language/pt.json`
  - `package.json` + `pnpm-lock.yaml` (mediante `pnpm remove i18next-http-backend`)

---

## Problema y evidencia

1. **Uso de índice de array como `key` (`react-doctor/no-array-index-as-key`, 6 warnings):**
   - `src/components/FAQ.jsx:31`: `key={index}` (además `t('faq.questions', { returnObjects: true })` carece de guarda `Array.isArray`).
   - `src/pages/Home.jsx:118, 134, 150`: `key={index}` en `step1Features`, `step2Features`, `step3Features`.
   - `src/pages/BlogArticle.jsx:64, 73`: `key={index}` en la tabla de contenidos y en las secciones del artículo.

2. **Llamada impura durante el render (`src/components/layout/Footer.jsx:9`, `oxlint react(purity)`):**
   ```jsx
   const currentYear = new Date().getFullYear();
   ```

3. **URLs canónicas con doble barra, meta tags duplicados y `<html lang>` estático:**
   - `src/pages/Home.jsx:16`: `const websiteURL = 'https://tusioweb.com/';` produce `${websiteURL}/${currentLang}` → `https://tusioweb.com//en`.
   - `src/pages/Home.jsx:56-65`: `<meta property="og:url">` y `<meta property="og:locale">` están declarados dos veces.
   - `index.html:2` define `<html lang="en">` y ninguna página actualiza `htmlAttributes={{ lang: currentLang }}` en `<Helmet>`.
   - `websiteUrl`, `contactEmail` y `toolName` están duplicados en `Home.jsx`, `Blog.jsx`, `BlogArticle.jsx`, `Contact.jsx` y `PrivacyPolicy.jsx`.

4. **Clave i18n faltante en portugués (`src/language/pt.json`):**
   Falta `"beforeYouWrite"` dentro de `"contact"`, por lo que `/pt/contact` muestra `"contact.beforeYouWrite"`.

5. **Ordenamiento en render, helper duplicado y dependencia sin uso:**
   - `src/pages/Blog.jsx:15` ordena `[...articles]` dentro del cuerpo del componente y duplica `formatDate` con `BlogArticle.jsx:25`.
   - `package.json:15` declara `"i18next-http-backend": "^3.0.2"`, nunca importado en `src/`.

---

## Receta canónica y código objetivo

### 1. Claves estables (`FAQ.jsx`, `Home.jsx`, `BlogArticle.jsx`)
- En `src/components/FAQ.jsx`:
  ```jsx
  const rawFaqs = t('faq.questions', { returnObjects: true });
  const faqs = Array.isArray(rawFaqs) ? rawFaqs : [];
  ...
  {faqs.map((faq, index) => (
    <div key={faq.question} ...>
  ```
- En `src/pages/Home.jsx`: para cada paso (`step1Features`, `step2Features`, `step3Features`), usar `key={feature}` (y proteger con `Array.isArray(...)` o un helper local `getFeatures(key)`).
- En `src/pages/BlogArticle.jsx`: usar `key={section.title}` en ambos `.map((section, index) => ...)` (manteniendo `id={`section-${index}`}` para los enlaces `#section-${index}`).

### 2. `src/components/layout/Footer.jsx`
Mover `CURRENT_YEAR` fuera del componente:
```jsx
const CURRENT_YEAR = new Date().getFullYear();

const Footer = () => {
  ...
  <p className="footer-copy">© {CURRENT_YEAR} Typography Tool.</p>
```

### 3. `src/config/site.js` y metadatos `<Helmet>`
```js
export const SITE_CONFIG = {
  name: 'Typography Tool',
  url: 'https://tusioweb.com',
  email: 'tu-email@domain.com',
  supportedLanguages: ['en', 'es', 'pt'],
};
```
- Usar `SITE_CONFIG` en `Home.jsx`, `Blog.jsx`, `BlogArticle.jsx`, `Contact.jsx`, `PrivacyPolicy.jsx` y `LanguageRoute.jsx`.
- En `Home.jsx`: eliminar el segundo `<meta property="og:url">` y el segundo `<meta property="og:locale">`.
- En `<Helmet htmlAttributes={{ lang: currentLang }}>` de todas las páginas (`Home`, `Blog`, `BlogArticle`, `Contact`, `PrivacyPolicy`), sincronizar el atributo `lang` de `<html>`.

### 4. `src/utils/date.js` y `src/pages/Blog.jsx`
Crear `src/utils/date.js`:
```js
const LOCALE_MAP = {
  es: 'es-ES',
  pt: 'pt-BR',
  en: 'en-US',
};

export const formatArticleDate = (dateStr, lang) => {
  const date = new Date(`${dateStr}T00:00:00`);
  const locale = LOCALE_MAP[lang] || 'en-US';
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};
```
Mover `const SORTED_ARTICLES = [...articles].sort((a, b) => new Date(b.date) - new Date(a.date));` a nivel de módulo en `Blog.jsx` y reutilizar `formatArticleDate` en `Blog.jsx` y `BlogArticle.jsx`.

### 5. `src/language/pt.json` y `package.json`
- Añadir `"beforeYouWrite": "Antes de Escrever",` dentro de `"contact"` en `src/language/pt.json`.
- Ejecutar `pnpm remove i18next-http-backend`.

---

## Pasos ordenados

1. Crear `src/config/site.js` y `src/utils/date.js`.
2. Actualizar `key` y guardas `Array.isArray` en `src/components/FAQ.jsx`, `src/pages/Home.jsx` y `src/pages/BlogArticle.jsx`.
3. Mover `CURRENT_YEAR` fuera de `Footer` en `src/components/layout/Footer.jsx`.
4. Migrar `Blog.jsx`, `BlogArticle.jsx`, `Home.jsx`, `Contact.jsx`, `PrivacyPolicy.jsx` y `LanguageRoute.jsx` a `SITE_CONFIG`, `formatArticleDate`, `<Helmet htmlAttributes={{ lang: currentLang }}>`, y eliminar los meta tags duplicados en `Home.jsx`.
5. Añadir `"beforeYouWrite"` en `src/language/pt.json`.
6. Ejecutar `pnpm remove i18next-http-backend`.

---

## Límites de alcance (Out of Scope)

- No modificar el contenido de `src/data/articles.js` ni `src/policies.md`.
- No ejecutar `pnpm build`.

---

## Verificación

### Mecánica
- `pnpm lint`: debe reportar **0 errores y 0 advertencias**.
- `pnpm dlx react-doctor@latest --scope changed` y escaneo completo: deben desaparecer todas las ocurrencias de `no-array-index-as-key`.

### Conductual
1. Visitar `/pt/contact` y comprobar que aparece **"Antes de Escrever"** en lugar de la clave sin traducir.
2. Inspeccionar `<head>` y `<html>` en DevTools al visitar `/es` y `/en/blog`: `<html lang="es">` se actualiza y `<link rel="canonical">` no contiene `//`.
3. Comprobar que el footer muestra el año actual sin advertencias de linter.
