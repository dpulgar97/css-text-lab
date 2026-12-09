# Plan 002: Cleanup de timers de scroll, eliminación de código muerto y corrección de rutas SPA

- **ID:** `002`
- **Severidad:** `HIGH`
- **Categoría:** `Bugs` + `Maintainability`
- **Reglas:** `react-doctor/effect-needs-cleanup` (2 errores)
- **Base commit:** `6608be4`
- **Archivos afectados:**
  - `src/App.jsx`
  - `src/hooks/useScrollToHash.js` *(eliminar)*
  - `src/utils/evaluateClamp.js` *(eliminar)*
  - `src/pages/Home.jsx`
  - `src/pages/Contact.jsx`
  - `src/components/layout/LanguageRoute.jsx`

---

## Problema y evidencia

1. **Timer sin limpieza en `src/App.jsx:17-42` (`react-doctor/effect-needs-cleanup`, ERROR):**
   ```jsx
   if (element) {
     setTimeout(() => {
       element.scrollIntoView({ behavior: 'auto', block: 'start' });
     }, 150);
   }
   ```
   Si el componente se desmonta o cambia `location` antes de 150 ms, el `setTimeout` sigue pendiente sin `clearTimeout`.

2. **Código muerto con timer sin limpieza (`src/hooks/useScrollToHash.js` y `src/utils/evaluateClamp.js`):**
   - `src/hooks/useScrollToHash.js` tiene 0 importaciones en todo `src/` y dispara el segundo **ERROR** de `react-doctor/effect-needs-cleanup`.
   - `src/utils/evaluateClamp.js` tiene 0 importaciones en todo `src/`.

3. **Navegación con recarga completa y pérdida de idioma (`Home.jsx:232`, `Contact.jsx:70`):**
   - `src/pages/Home.jsx:232`: `<a href="/blog" className="btn-primary">` recarga la SPA completa y envía al usuario de `/es` o `/pt` a `/en/blog`.
   - `src/pages/Contact.jsx:70`: `<a href={`/${currentLang}#faq`}>` provoca recarga completa en lugar de usar `<Link>` de React Router.

4. **Historial y ruta 404 (`LanguageRoute.jsx:18`, `App.jsx:51-66`):**
   - `LanguageRoute.jsx:18` usa `navigate('/en')` sin `{ replace: true }`, dejando la ruta inválida en el historial.
   - `App.jsx` carece de `<Route path="*" element={<Navigate to="/en" replace />} />`.

---

## Receta canónica y código objetivo

### 1. `src/App.jsx`
Guardar el identificador del timeout y devolver la función de limpieza en `ScrollHandler`, además de añadir la ruta catch-all `*`:

```jsx
  useEffect(() => {
    let timeoutId;

    if (location.state?.scrollPosition) {
      window.scrollTo(
        location.state.scrollPosition.x,
        location.state.scrollPosition.y
      );
      window.history.replaceState({}, document.title);
    } else if (location.hash) {
      const id = location.hash.replace('#', '');
      const element = document.getElementById(id);

      if (element) {
        timeoutId = setTimeout(() => {
          element.scrollIntoView({ behavior: 'auto', block: 'start' });
        }, 150);
      }
    } else {
      window.scrollTo(0, 0);
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [location]);
```

Y dentro de `<Routes>`:

```jsx
        {/* Redirigir rutas desconocidas a /en */}
        <Route path="*" element={<Navigate to="/en" replace />} />
```

### 2. `src/pages/Home.jsx` y `src/pages/Contact.jsx`
- En `Home.jsx`: importar `Link` junto a `useParams` (`import { Link, useParams } from 'react-router-dom';`) y reemplazar línea 232:
  ```jsx
  <Link to={`/${currentLang}/blog`} className="btn-primary">
    {t('home.visitBlog')} →
  </Link>
  ```
- En `Contact.jsx`: importar `Link` (`import { Link, useParams } from 'react-router-dom';`) y reemplazar línea 70:
  ```jsx
  <Link to={`/${currentLang}#faq`}>{t('contact.faqLinkText')}</Link>
  ```

### 3. `src/components/layout/LanguageRoute.jsx`
En línea 18:
```jsx
navigate('/en', { replace: true });
```

---

## Pasos ordenados

1. Editar `src/App.jsx` para añadir `clearTimeout` en el `return` de `useEffect` y agregar `<Route path="*" element={<Navigate to="/en" replace />} />`.
2. Eliminar `src/hooks/useScrollToHash.js` y `src/utils/evaluateClamp.js`.
3. Reemplazar `<a href="/blog">` por `<Link to={`/${currentLang}/blog`}>` en `src/pages/Home.jsx`.
4. Reemplazar `<a href={`/${currentLang}#faq`}>` por `<Link to={`/${currentLang}#faq`}>` en `src/pages/Contact.jsx`.
5. Añadir `{ replace: true }` en `navigate('/en', { replace: true })` dentro de `src/components/layout/LanguageRoute.jsx`.

---

## Límites de alcance (Out of Scope)

- No modificar `dangerouslySetInnerHTML` ni `key={index}` en `Home.jsx` (corresponden a los planes 003 y 006).
- No modificar CSS ni `package.json`.
- No ejecutar `pnpm build`.

---

## Verificación

### Mecánica
- `pnpm lint`: debe pasar sin errores.
- `pnpm dlx react-doctor@latest --scope changed` (y escaneo general): debe reportar **0 errores** (`effect-needs-cleanup` eliminado por completo).

### Conductual
1. Navegar a `/es`, hacer clic en **Visitar Blog** y confirmar que abre `/es/blog` de forma instantánea (sin recarga de página).
2. Navegar a `/es/contact`, hacer clic en el enlace hacia Preguntas Frecuentes y confirmar que navega a `/es#faq` y hace scroll a la sección `#faq`.
3. Navegar a `/ruta-invalida` y confirmar redirección a `/en` sin dejar la ruta inválida en el botón Atrás del navegador.
