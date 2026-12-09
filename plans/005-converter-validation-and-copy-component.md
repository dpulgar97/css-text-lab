# Plan 005: Extraer `CopyButton` reutilizable y corregir validaciones del conversor

- **ID:** `005`
- **Severidad:** `MEDIUM`
- **Categoría:** `Maintainability` + `Bugs`
- **Reglas:** `react-doctor/duplicate-jsx-subtree` (`ClampGenerator.jsx` ↔ `UnitConverter.jsx`), auditoría de lógica/i18n en `useConverter.js` y `convertions.js`
- **Base commit:** `6608be4`
- **Archivos afectados:**
  - `src/hooks/useCopyToClipboard.js` *(nuevo)*
  - `src/components/CopyButton.jsx` *(nuevo)*
  - `src/components/CopyButton.css` *(nuevo)*
  - `src/features/typograghy-tool/ClampGenerator.jsx` y `ClampGenerator.css`
  - `src/features/typograghy-tool/UnitConverter.jsx` y `UnitConverter.css`
  - `src/hooks/useConverter.js`
  - `src/utils/convertions.js`
  - `src/language/en.json`, `src/language/es.json`, `src/language/pt.json`

---

## Problema y evidencia

1. **Botón de copia duplicado y timer sin cleanup (`ClampGenerator.jsx:42-64, 195-218` ↔ `UnitConverter.jsx:30-50, 178-201`):**
   Ambos componentes repiten 24 líneas de JSX (con SVGs inline) y 20 líneas de lógica de portapapeles con `setTimeout(() => setIsCopied(false), 2000)` sin `clearTimeout` al desmontar. Dispara `react-doctor/duplicate-jsx-subtree`.

2. **División por cero en `src/utils/convertions.js:78-80`:**
   ```js
   case "vh":
     return (valueInPx / viewportHeight) * 100;
   case "vw":
     return (valueInPx / viewportWidth) * 100;
   ```
   Si el usuario introduce `0` en `viewportWidth` o `viewportHeight`, `convertUnit` devuelve `Infinity` o `NaN`.

3. **Etiqueta compartida errónea y textos sin traducir (`useConverter.js:38-42`, `UnitConverter.jsx:126-158`):**
   Cuando se convierte entre `vw` y `vh`, ambos inputs usan la misma variable `viewportLabel`, mostrando `"Viewport Height (px)"` en el input de `Viewport Width`. Además, `"Required for vw calculations"` y `"Required for vh calculations"` están hardcodeados en inglés.

4. **Código muerto y falta de validación en viewport (`useConverter.js:21-25, 72-84, 103`):**
   `toast`, `_showToast` y `hideToast` nunca se activan; `handleViewportWidthChange` y `handleViewportHeightChange` aceptan texto no numérico.

---

## Receta canónica y código objetivo

### 1. `src/hooks/useCopyToClipboard.js`
```js
import { useState, useRef, useEffect, useCallback } from 'react';

export const useCopyToClipboard = (resetDelay = 2000) => {
  const [isCopied, setIsCopied] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const copy = useCallback(
    async (text) => {
      if (!text) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const textarea = document.createElement('textarea');
          textarea.value = text;
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
        }
        setIsCopied(true);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => setIsCopied(false), resetDelay);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    },
    [resetDelay],
  );

  return { isCopied, copy };
};
```

### 2. `src/components/CopyButton.jsx` y `src/components/CopyButton.css`
Usar `Check` y `Copy` de `lucide-react` (ya instalado en `package.json`):

```jsx
import React from 'react';
import { Check, Copy } from 'lucide-react';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import './CopyButton.css';

const CopyButton = ({ text, copyLabel, copiedLabel }) => {
  const { isCopied, copy } = useCopyToClipboard();

  return (
    <button
      type="button"
      onClick={() => copy(text)}
      className={`copy-btn ${isCopied ? 'copied' : ''}`}
      aria-label={copyLabel}
      title={copyLabel}
    >
      {isCopied ? (
        <>
          <Check className="icon" size={14} aria-hidden="true" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="icon" size={14} aria-hidden="true" />
          <span>{copyLabel}</span>
        </>
      )}
    </button>
  );
};

export default CopyButton;
```

Mover las reglas `.copy-btn`, `.copy-btn:hover`, `.copy-btn.copied`, `.copy-btn .icon` (y sus variantes `@media (max-width: 480px)` / `@media (max-width: 768px)`) a `CopyButton.css`, eliminando las copias duplicadas en `ClampGenerator.css` y `UnitConverter.css`.

### 3. `src/utils/convertions.js`
Proteger `fromPixels` y `formatResult` contra divisores `<= 0` y valores no finitos:
```js
const fromPixels = (valueInPx, unit, baseFontSize, viewportWidth, viewportHeight) => {
  switch (unit) {
    case "px":
      return valueInPx;
    case "rem":
    case "em":
      return baseFontSize > 0 ? valueInPx / baseFontSize : 0;
    case "pt":
      return valueInPx / (4 / 3);
    case "vh":
      return viewportHeight > 0 ? (valueInPx / viewportHeight) * 100 : 0;
    case "vw":
      return viewportWidth > 0 ? (valueInPx / viewportWidth) * 100 : 0;
    default:
      return valueInPx;
  }
};

export const formatResult = (value) => {
  if (!Number.isFinite(value)) return 0;
  return parseFloat(value.toFixed(4));
};
```

### 4. `src/hooks/useConverter.js`, `UnitConverter.jsx` e i18n
- Eliminar `toast`, `_showToast`, `hideToast`, `viewportLabel` y el bloque `{toast.show && ...}` (más estilos `.toast*` en `UnitConverter.css`).
- Validar enteros/decimales positivos en `handleViewportWidthChange` y `handleViewportHeightChange`:
  ```js
  const handleViewportWidthChange = (e) => {
    const value = e.target.value;
    if (value === "" || /^\d*$/.test(value)) {
      setViewportWidth(value);
    }
  };
  const handleViewportHeightChange = (e) => {
    const value = e.target.value;
    if (value === "" || /^\d*$/.test(value)) {
      setViewportHeight(value);
    }
  };
  ```
- Añadir claves bajo `tool.unitConverter` en `en.json`, `es.json` y `pt.json`:
  - `en.json`: `"viewportWidth": "Viewport Width (px)"`, `"viewportHeight": "Viewport Height (px)"`, `"viewportWidthHint": "Required for vw calculations"`, `"viewportHeightHint": "Required for vh calculations"`
  - `es.json`: `"viewportWidth": "Ancho del Viewport (px)"`, `"viewportHeight": "Alto del Viewport (px)"`, `"viewportWidthHint": "Requerido para cálculos vw"`, `"viewportHeightHint": "Requerido para cálculos vh"`
  - `pt.json`: `"viewportWidth": "Largura do Viewport (px)"`, `"viewportHeight": "Altura do Viewport (px)"`, `"viewportWidthHint": "Necessário para cálculos vw"`, `"viewportHeightHint": "Necessário para cálculos vh"`

---

## Pasos ordenados

1. Crear `src/hooks/useCopyToClipboard.js`, `src/components/CopyButton.jsx` y `src/components/CopyButton.css`.
2. Reemplazar el botón de copia y su lógica local en `ClampGenerator.jsx` y `UnitConverter.jsx` usando `<CopyButton />`. Limpiar reglas `.copy-btn` duplicadas de `ClampGenerator.css` y `UnitConverter.css`.
3. Proteger divisiones por cero y `NaN`/`Infinity` en `src/utils/convertions.js`.
4. Limpiar `toast` / `viewportLabel` y validar viewport inputs en `src/hooks/useConverter.js` y `src/features/typograghy-tool/UnitConverter.jsx`.
5. Añadir las 4 claves de traducción en `src/language/en.json`, `es.json` y `pt.json`.

---

## Límites de alcance (Out of Scope)

- No renombrar el archivo `convertions.js` ni la carpeta `typograghy-tool/` en este plan (es un cambio estructural separado para no romper imports de otros planes).
- No ejecutar `pnpm build`.

---

## Verificación

### Mecánica
- `pnpm lint`: debe pasar sin errores.
- `pnpm dlx react-doctor@latest --scope changed`: debe eliminar `react-doctor/duplicate-jsx-subtree` entre `ClampGenerator.jsx` y `UnitConverter.jsx`.

### Conductual
1. En `Unit Converter`, seleccionar `From: vw` y `To: vh`: ambos inputs de viewport aparecen con su etiqueta y hint correctos en EN, ES y PT.
2. Introducir `0` en `Viewport Width` o `Viewport Height`: el resultado muestra `0`, nunca `Infinity` ni `NaN`.
3. Pulsar `Copy` en `Unit Converter` y `Clamp Generator` en escritorio y móvil (`375px`): el botón ocupa 100% del ancho en móvil, cambia a `Copied!` y revierte a los 2 segundos.
