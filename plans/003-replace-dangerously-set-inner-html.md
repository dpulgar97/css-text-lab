# Plan 003: Eliminar `dangerouslySetInnerHTML` usando `<Trans>` de `react-i18next`

- **ID:** `003`
- **Severidad:** `HIGH`
- **Categoría:** `Security` + `Bugs`
- **Reglas:** Auditoría de seguridad (`dangerouslySetInnerHTML`) + bug visual en `.hero-title .highlight`
- **Base commit:** `6608be4`
- **Archivos afectados:**
  - `src/pages/Home.jsx`
  - `src/features/typograghy-tool/ViewportPreview.jsx`

---

## Problema y evidencia

1. **`src/pages/Home.jsx:19, 83-86`:**
   ```jsx
   const renderHTML = (text) => ({ __html: text });
   ...
   <h1
     className="hero-title"
     dangerouslySetInnerHTML={renderHTML(t('home.heroTitle'))}
   />
   ```
   Los archivos `src/language/{en,es,pt}.json` definen `"heroTitle": "Responsive Typography, <highlight>Simplified</highlight>"`. Al inyectarse como HTML crudo, el navegador crea una etiqueta no estándar `<highlight>` sin clase `.highlight`, por lo que la regla CSS `.hero-title .highlight` en `src/pages/Home.css:37` nunca se aplica y se mantiene un sink `dangerouslySetInnerHTML` innecesario.

2. **`src/features/typograghy-tool/ViewportPreview.jsx:180-183`:**
   ```jsx
   <span
     className="note-text"
     dangerouslySetInnerHTML={{ __html: t('tool.viewportPreview.note') }}
   />
   ```
   Se usa `dangerouslySetInnerHTML` únicamente para renderizar `<code>vw</code>` dentro de la nota.

---

## Receta canónica y código objetivo

### 1. `src/pages/Home.jsx`
Importar `Trans` desde `'react-i18next'`, eliminar `renderHTML` y reemplazar el `<h1>`:

```jsx
import { useTranslation, Trans } from 'react-i18next';
```

```jsx
<h1 className="hero-title">
  <Trans
    i18nKey="home.heroTitle"
    components={{ highlight: <span className="highlight" /> }}
  />
</h1>
```

### 2. `src/features/typograghy-tool/ViewportPreview.jsx`
Importar `Trans` desde `'react-i18next'` y reemplazar el `<span>` de `.preview-note`:

```jsx
import { useTranslation, Trans } from 'react-i18next';
```

```jsx
<div className="preview-note">
  <span className="note-text">
    <Trans
      i18nKey="tool.viewportPreview.note"
      components={{ code: <code /> }}
    />
  </span>
</div>
```

*(Nota: `en.json`, `es.json` y `pt.json` ya utilizan `<highlight>...</highlight>` y `<code>vw</code>`, por lo que no requieren cambios.)*

---

## Pasos ordenados

1. En `src/pages/Home.jsx`, importar `Trans` de `'react-i18next'`, eliminar `renderHTML` y reemplazar el atributo `dangerouslySetInnerHTML` del `<h1>` por `<Trans>`.
2. En `src/features/typograghy-tool/ViewportPreview.jsx`, importar `Trans` de `'react-i18next'` y reemplazar el `dangerouslySetInnerHTML` de `.note-text` por `<Trans>`.

---

## Límites de alcance (Out of Scope)

- No modificar los archivos JSON de `src/language/` ni los estilos en `Home.css` o `ViewportPreview.css`.
- No tocar los `useEffect` de `ViewportPreview.jsx` (Plan 001) ni las listas de `Home.jsx` (Plan 006).
- No ejecutar `pnpm build`.

---

## Verificación

### Mecánica
- `grep -rn "dangerouslySetInnerHTML" src/` debe devolver **0 resultados**.
- `pnpm lint` debe pasar sin errores.
- `pnpm dlx react-doctor@latest --scope changed` debe pasar sin nuevos diagnósticos.

### Conductual
1. Abrir `/en`, `/es` y `/pt` y comprobar que el texto de `heroTitle` renderiza la palabra resaltada dentro de `<span class="highlight">`.
2. Comprobar en la tarjeta `Live Preview` que la nota inferior renderiza `<code>vw</code>` con su estilo monoespaciado en los 3 idiomas.
3. Verificar visualmente en móvil (`375px`) y escritorio (`1280px`).
