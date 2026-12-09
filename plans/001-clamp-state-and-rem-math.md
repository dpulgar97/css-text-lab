# Plan 001: Elevar estado de `clamp`, corregir matemática `rem` y eliminar `setState` en `useEffect`

- **ID:** `001`
- **Severidad:** `HIGH`
- **Categoría:** `Bugs` + `Performance`
- **Reglas:** `react-doctor/no-pass-data-to-parent`, `oxlint react(set-state-in-effect)`, auditoría manual de lógica (`clamp.js`)
- **Base commit:** `6608be4`
- **Archivos afectados:**
  - `src/utils/clamp.js`
  - `src/hooks/useClamp.js`
  - `src/hooks/useViewportPreview.js`
  - `src/features/typograghy-tool/Island.jsx`
  - `src/features/typograghy-tool/ClampGenerator.jsx`
  - `src/features/typograghy-tool/ViewportPreview.jsx`

---

## Problema y evidencia

1. **Bug matemático en `rem` (`src/utils/clamp.js:40-52`):**
   Cuando `fontUnit === 'rem'`, `calculateClamp` divide la diferencia en `rem` entre la diferencia de viewport en `px` sin convertir `rem` a `px` (`baseFontSize = 16`):
   ```js
   const slope = (fontSizeMax - fontSizeMin) / (viewportMax - viewportMin);
   const intercept = fontSizeMin - slope * viewportMin;
   ```
   Para `1rem`–`2rem` y `600px`–`1400px`, calcula `slope = 1 / 800 = 0.00125` y genera `0.125vw` en lugar de `2vw` (16 veces menor al valor correcto).

2. **Paso de datos hijo → padre vía `useEffect` (`src/features/typograghy-tool/ClampGenerator.jsx:29-40`):**
   ```jsx
   useEffect(() => {
     if (clampResult?.full && onClampChange) {
       onClampChange({ ... });
     }
   }, [clampResult, fontUnit, viewportMin, viewportMax, fontSizeMin, fontSizeMax, onClampChange]);
   ```
   Esto provoca un doble render en cada pulsación de tecla dentro de la ruta crítica (`Island`). Además, `Island.jsx:13` inicializa `fontUnit: 'rem'` mientras `useClamp.js:14` inicializa `fontUnit: 'px'`.

3. **Efectos innecesarios y `setState` síncrono en `ViewportPreview.jsx:30-40`:**
   ```jsx
   useEffect(() => {
     if (clampValue) {
       updateClamp(clampValue);
     }
   }, [clampValue, updateClamp]);

   useEffect(() => {
     if (viewportMin && viewportMax) {
       setViewportWidth(Math.round((viewportMin + viewportMax) / 2));
     }
   }, [viewportMin, viewportMax]);
   ```
   El primer efecto espeja `clampValue` en `useViewportPreview`, aunque `ViewportPreview` lo sobrescribe con `previewFontSize`. El segundo dispara `oxlint react(set-state-in-effect)` y causa renders en cascada.

---

## Receta canónica y código objetivo

### 1. `src/utils/clamp.js`
Convertir los tamaños a `px` usando `baseFontSize = 16` cuando `fontUnit === "rem"` antes de calcular pendiente e intercepto, y formatear el signo del intercepto de forma válida en CSS:

```js
export const calculateClamp = (
  viewportMin,
  viewportMax,
  fontSizeMin,
  fontSizeMax,
  fontUnit,
  baseFontSize = 16,
) => {
  if (viewportMin >= viewportMax) {
    return { error: "Viewport min must be less than viewport max" };
  }

  if (fontSizeMin >= fontSizeMax) {
    return { error: "Font size min must be less than font size max" };
  }

  const unitFactor = fontUnit === "rem" ? baseFontSize : 1;
  const minPx = fontSizeMin * unitFactor;
  const maxPx = fontSizeMax * unitFactor;

  const slopePx = (maxPx - minPx) / (viewportMax - viewportMin);
  const interceptPx = minPx - slopePx * viewportMin;
  const interceptOut = interceptPx / unitFactor;
  const vwValue = slopePx * 100;

  const format = (num) => parseFloat(num.toFixed(4));
  const formattedIntercept = format(interceptOut);
  const formattedVw = format(vwValue);

  const ideal =
    formattedIntercept < 0
      ? `${formattedVw}vw - ${format(Math.abs(interceptOut))}${fontUnit}`
      : `${formattedIntercept}${fontUnit} + ${formattedVw}vw`;

  return {
    min: `${format(fontSizeMin)}${fontUnit}`,
    max: `${format(fontSizeMax)}${fontUnit}`,
    ideal,
    full: `clamp(${format(fontSizeMin)}${fontUnit}, ${ideal}, ${format(fontSizeMax)}${fontUnit})`,
  };
};
```

### 2. Elevar `useClamp()` a `src/features/typograghy-tool/Island.jsx`
En `Island.jsx`, invocar `useClamp()` directamente y derivar `clampData` con `useMemo` (o pasando el objeto `clamp` a `ClampGenerator` y `clampData` a `ViewportPreview`), eliminando `useState(clampData)` y `handleClampChange`:

```jsx
import React, { useMemo } from 'react';
import UnitConverter from './UnitConverter';
import ClampGenerator from './ClampGenerator';
import ViewportPreview from './ViewportPreview';
import { useTranslation } from 'react-i18next';
import { useClamp } from '../../hooks/useClamp';

import './Island.css';

const Island = () => {
  const { t } = useTranslation();
  const clamp = useClamp();

  const clampData = useMemo(
    () => ({
      clampValue: clamp.clampResult?.full || '',
      fontUnit: clamp.fontUnit,
      viewportMin: parseFloat(clamp.viewportMin) || 600,
      viewportMax: parseFloat(clamp.viewportMax) || 1400,
      fontSizeMin: parseFloat(clamp.fontSizeMin) || 16,
      fontSizeMax: parseFloat(clamp.fontSizeMax) || 24,
    }),
    [
      clamp.clampResult,
      clamp.fontUnit,
      clamp.viewportMin,
      clamp.viewportMax,
      clamp.fontSizeMin,
      clamp.fontSizeMax,
    ],
  );

  return (
    <div className="island-container">
      {/* ...header igual... */}
      <div className="island-body">
        <section className="island-controls">
          <div className="control-section">
            <UnitConverter />
          </div>
          <div className="control-section">
            <ClampGenerator {...clamp} />
          </div>
        </section>
        <section className="island-preview">
          <ViewportPreview clampData={clampData} />
        </section>
      </div>
    </div>
  );
};
```

### 3. `src/features/typograghy-tool/ClampGenerator.jsx`
Recibir todas las propiedades y handlers desde `props` (sin llamar a `useClamp()`, sin `useEffect` y sin `onClampChange`):

```jsx
const ClampGenerator = ({
  viewportMin,
  viewportMax,
  viewportUnit,
  fontSizeMin,
  fontSizeMax,
  fontUnit,
  clampResult,
  error,
  fontUnits,
  handleViewportMinChange,
  handleViewportMaxChange,
  handleFontSizeMinChange,
  handleFontSizeMaxChange,
  handleFontUnitChange,
}) => {
  // Solo estado local UI de copiado (isCopied)
```

### 4. `src/hooks/useViewportPreview.js` y `src/features/typograghy-tool/ViewportPreview.jsx`
- En `useViewportPreview.js`, eliminar `clampValue`, `updateClamp` y `initialClamp`: que solo gestione `selectedFont`, `fonts`, la carga de Google Fonts y `previewFontFamily`.
- En `ViewportPreview.jsx`, eliminar ambos `useEffect` y usar un estado vinculado a la clave del rango `${viewportMin}-${viewportMax}` para resetear el ancho solo cuando cambia el rango de entrada, sin `useEffect`:

```jsx
const rangeKey = `${viewportMin ?? ''}-${viewportMax ?? ''}`;
const defaultWidth =
  viewportMin && viewportMax ? Math.round((viewportMin + viewportMax) / 2) : 750;

const [sliderState, setSliderState] = useState({
  rangeKey,
  width: defaultWidth,
});

const viewportWidth =
  sliderState.rangeKey === rangeKey ? sliderState.width : defaultWidth;
```

Y en los handlers (`handleSliderChange`, `stepUp`, `stepDown`):

```jsx
const handleSliderChange = useCallback(
  (e) => {
    setSliderState({ rangeKey, width: Number(e.target.value) });
  },
  [rangeKey],
);

const stepUp = useCallback(() => {
  setSliderState((prev) => {
    const base = prev.rangeKey === rangeKey ? prev.width : defaultWidth;
    return { rangeKey, width: Math.min(base + 10, SLIDER_MAX) };
  });
}, [rangeKey, defaultWidth]);

const stepDown = useCallback(() => {
  setSliderState((prev) => {
    const base = prev.rangeKey === rangeKey ? prev.width : defaultWidth;
    return { rangeKey, width: Math.max(base - 10, SLIDER_MIN) };
  });
}, [rangeKey, defaultWidth]);
```

---

## Pasos ordenados

1. Actualizar `calculateClamp` en `src/utils/clamp.js` con la conversión `rem` → `px` y formato de intercepto negativo.
2. Simplificar `src/hooks/useViewportPreview.js` retirando `clampValue` y `updateClamp`.
3. Elevar `useClamp()` a `src/features/typograghy-tool/Island.jsx` y pasar props a `ClampGenerator`.
4. Adaptar `src/features/typograghy-tool/ClampGenerator.jsx` para recibir props y eliminar su `useEffect`.
5. Actualizar `src/features/typograghy-tool/ViewportPreview.jsx` eliminando los dos `useEffect` y aplicando el patrón `sliderState` con `rangeKey`.

---

## Límites de alcance (Out of Scope)

- No modificar `UnitConverter.jsx`, `Navbar.jsx`, `Home.jsx`, `App.jsx` ni archivos CSS en este plan.
- No reemplazar `dangerouslySetInnerHTML` en `ViewportPreview.jsx` (corresponde al Plan 003).
- No extraer `CopyButton` (corresponde al Plan 005).
- No ejecutar `pnpm build`.

---

## Verificación

### Mecánica
- Ejecutar `pnpm lint`: debe desaparecer el warning `react(set-state-in-effect)` en `ViewportPreview.jsx`.
- Ejecutar `pnpm dlx react-doctor@latest --scope changed`: debe desaparecer `react-doctor/no-pass-data-to-parent`.

### Conductual
1. En `Clamp Generator`, configurar `Viewport Min = 600`, `Viewport Max = 1400`, `Font Size Min = 1`, `Font Size Max = 2` y unidad `rem`:
   - Confirmar que el CSS generado es `font-size: clamp(1rem, 0.25rem + 2vw, 2rem);`.
2. Mover el slider de `Live Preview` a `600px`, `1000px` y `1400px` y confirmar que el tamaño calculado es `1rem`, `1.5rem` y `2rem` respectivamente.
3. Probar en escritorio (`1280px`) y móvil (`375px`) que la UI sigue siendo completamente responsive.
4. En React DevTools ("Highlight updates"), verificar que editar un campo en `ClampGenerator` ya no provoca un segundo render encadenado en `Island` / `ViewportPreview`.
