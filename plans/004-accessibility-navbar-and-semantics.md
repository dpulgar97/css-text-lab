# Plan 004: Accesibilidad en `Navbar`, semántica de encabezados y normalización de `LanguageSelector`

- **ID:** `004`
- **Severidad:** `HIGH`
- **Categoría:** `Accessibility` + `Bugs`
- **Reglas:** `react-doctor/click-events-have-key-events`, `react-doctor/no-static-element-interactions`, auditoría a11y/semántica
- **Base commit:** `6608be4`
- **Archivos afectados:**
  - `src/components/layout/Navbar.jsx`
  - `src/components/layout/Navbar.css`
  - `src/features/typograghy-tool/Island.jsx`
  - `src/features/typograghy-tool/ViewportPreview.jsx`
  - `src/components/FAQ.jsx`
  - `src/components/LanguageSelector.jsx`

---

## Problema y evidencia

1. **Overlay móvil inaccesible por teclado y lector de pantalla (`src/components/layout/Navbar.jsx:109`):**
   ```jsx
   {menuOpen && <div className="nav-overlay active" onClick={closeMenu} />}
   ```
   Dispara `react-doctor/click-events-have-key-events` y `react-doctor/no-static-element-interactions`. Además no cierra el menú móvil al pulsar `Escape`.

2. **Enlace activo de Home roto (`src/components/layout/Navbar.jsx:17, 67`):**
   `isActive('/')` evalúa `location.pathname === \`/${lang}/\`` cuando la ruta real es `/${lang}` (sin barra final), por lo que el enlace Home nunca recibe la clase `.active`.

3. **Pérdida de scroll al abrir menú móvil (`src/components/layout/Navbar.jsx:22-40`):**
   ```js
   document.body.style.position = 'fixed';
   document.body.style.top = '0';
   ```
   Al abrir el menú con scroll avanzado, `top = '0'` salta la página al inicio y al cerrar no restaura la posición original.

4. **Múltiples `<h1>` en `Home`:**
   `Home.jsx:83` (`hero-title`), `Island.jsx:28` (`island-title`) y `ViewportPreview.jsx:155` (`preview-heading`) renderizan tres `<h1>` en la misma vista.

5. **Botones sin `type="button"` y región FAQ sin etiqueta (`FAQ.jsx:34, 52-57`, `ViewportPreview.jsx:106,135`, `LanguageSelector.jsx:89`, `Navbar.jsx:91,100`):**
   En `FAQ.jsx`, el panel `role="region"` no tiene `aria-labelledby` apuntando a su botón pregunta.

6. **Indicador de idioma fuera de rango y reemplazo de ruta frágil (`LanguageSelector.jsx:72, 80, 104`):**
   - Si `i18n.language` vale `'en-US'`, `LANGUAGES.findIndex((l) => l.code === currentLang)` devuelve `-1` y desplaza `.lang-indicator` a `-100%`.
   - `location.pathname.replace(\`/${lang}\`, '')` falla si `lang` es `undefined`.

---

## Receta canónica y código objetivo

### 1. `src/components/layout/Navbar.jsx` y `Navbar.css`
- Definir `const currentLang = lang || 'en';` y corregir `isActive`:
  ```jsx
  const isActive = (path) =>
    path === '/'
      ? location.pathname === `/${currentLang}` || location.pathname === `/${currentLang}/`
      : location.pathname === `/${currentLang}${path}`;
  ```
- Preservar `window.scrollY` al abrir/cerrar menú y escuchar `Escape`:
  ```jsx
  useEffect(() => {
    if (!menuOpen) return;

    const scrollY = window.scrollY;
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.removeEventListener('keydown', handleKeyDown);
      window.scrollTo(0, scrollY);
    };
  }, [menuOpen]);
  ```
- Añadir `type="button"` a `menu-toggle` y `mobile-close-header`.
- Reemplazar el overlay `<div>` en línea 109 por un `<button>` nativo:
  ```jsx
  {menuOpen && (
    <button
      type="button"
      className="nav-overlay active"
      onClick={closeMenu}
      aria-label="Close menu"
    />
  )}
  ```
- En `Navbar.css` dentro de `@media (max-width: 768px)` para `.nav-overlay`:
  ```css
  .nav-overlay {
    display: none;
    position: fixed;
    top: 73px;
    inset: 0;
    z-index: 999;
    border: none;
    padding: 0;
    background: transparent;
    cursor: pointer;
  }
  ```

### 2. Jerarquía de encabezados (`Island.jsx` y `ViewportPreview.jsx`)
- En `src/features/typograghy-tool/Island.jsx:28`:
  Cambiar `<h1 className="island-title">{t('tool.island.title')}</h1>` por `<h2 className="island-title">{t('tool.island.title')}</h2>` (conserva exactamente el mismo estilo visual).
- En `src/features/typograghy-tool/ViewportPreview.jsx:155`:
  Cambiar `<h1 className="preview-heading" ...>` por `<p className="preview-heading" ...>` y añadir `type="button"` a los botones `.slider-step-btn` (líneas 106 y 135).

### 3. `src/components/FAQ.jsx`
Añadir `type="button"`, `id={`faq-question-${index}`}` al botón y `aria-labelledby={`faq-question-${index}`}` al contenedor `role="region"`:
```jsx
<button
  type="button"
  id={`faq-question-${index}`}
  className="faq-question"
  onClick={() => toggleFAQ(index)}
  aria-expanded={openIndex === index}
  aria-controls={`faq-answer-${index}`}
>
...
<div
  id={`faq-answer-${index}`}
  className="faq-answer"
  role="region"
  aria-labelledby={`faq-question-${index}`}
  aria-hidden={openIndex !== index}
>
```

### 4. `src/components/LanguageSelector.jsx`
Normalizar el código de idioma base y usar regex para sustituir el prefijo en la URL:
```jsx
const rawLang = (lang || i18n.language || 'en').split('-')[0];
const currentLang = LANGUAGES.some((l) => l.code === rawLang) ? rawLang : 'en';
const activeIndex = Math.max(
  0,
  LANGUAGES.findIndex((l) => l.code === currentLang),
);

const changeLanguage = (newLang) => {
  if (newLang === currentLang) return;

  i18n.changeLanguage(newLang);
  localStorage.setItem('i18nextLng', newLang);

  const currentPath = location.pathname.replace(/^\/(en|es|pt)(?=\/|$)/, '');
  navigate(`/${newLang}${currentPath}`, { replace: true });
};
```
Añadir `type="button"` a `.lang-btn` y usar `transform: \`translateX(${activeIndex * 100}%)\`` en `.lang-indicator`.

---

## Pasos ordenados

1. Actualizar `src/components/layout/Navbar.jsx` y `src/components/layout/Navbar.css` (overlay `<button>`, `Escape`, `scrollY`, `isActive`, `type="button"`).
2. Cambiar `<h1>` a `<h2>` en `src/features/typograghy-tool/Island.jsx` y `<h1>` a `<p>` + `type="button"` en `src/features/typograghy-tool/ViewportPreview.jsx`.
3. Añadir `type="button"`, `id` y `aria-labelledby` en `src/components/FAQ.jsx`.
4. Normalizar `currentLang`, `activeIndex`, `type="button"` y la regex de ruta en `src/components/LanguageSelector.jsx`.

---

## Límites de alcance (Out of Scope)

- No modificar las claves `key={index}` en `FAQ.jsx` (se abordan en el Plan 006).
- No modificar los `useEffect` de `ViewportPreview.jsx` (Plan 001) ni `dangerouslySetInnerHTML` (Plan 003).
- No ejecutar `pnpm build`.

---

## Verificación

### Mecánica
- `pnpm lint`: debe pasar sin errores.
- `pnpm dlx react-doctor@latest --scope changed`: deben desaparecer `click-events-have-key-events` y `no-static-element-interactions`.

### Conductual
1. En viewport móvil (`375x667`), hacer scroll hacia abajo, abrir el menú hamburguesa, pulsar `Escape` y comprobar que cierra sin perder la posición de scroll; repetir tocando el overlay.
2. En escritorio (`1280px`), comprobar que el enlace `Home` / `Inicio` / `Início` muestra clase `.active` al visitar `/en`, `/es`, `/pt`.
3. En la consola del navegador en `Home`, verificar `document.querySelectorAll('h1').length === 1`.
4. Cambiar entre `EN`, `ES` y `PT` desde cualquier ruta (`/en/blog`, `/es/contact`) y confirmar que el indicador deslizante se alinea siempre sobre el botón activo.
