# CONTEXT.md — CSS Text Lab (`Typography Tool`)

## 1. Resumen del sistema

- **Nombre del paquete:** `css-text-lab` (marca mostrada en la interfaz: **Typography Tool**).
- **Propósito:** Aplicación web SPA multiidioma (`en`, `es`, `pt`) orientada a desarrolladores frontend para diseñar tipografía fluida y responsiva.
- **Herramienta principal (`Island`):** Reúne tres módulos interactivos en una tarjeta central:
  1. **Unit Converter (`UnitConverter`):** Conversión instantánea entre `px`, `rem`, `em`, `pt`, `vh` y `vw`, con base fija de `16px` para `rem`/`em`, campos condicionales de ancho/alto de viewport para `vw`/`vh` y botón de copia al portapapeles.
  2. **Clamp Generator (`ClampGenerator`):** Generación de `font-size: clamp(min, ideal, max)` a partir de viewport mínimo/máximo (`px`) y tamaño de fuente mínimo/máximo (`px` o `rem`), mostrando el desglose `Min / Ideal / Max` y copia al portapapeles.
  3. **Live Preview (`ViewportPreview`):** Vista previa en tiempo real con slider de ancho simulado (`350px`–`1400px`), botones de ajuste ±10px, cálculo del tamaño resultante y carga dinámica de 6 familias de Google Fonts más `system-ui`.
- **Páginas editoriales y legales:**
  - `Home`: Hero con la herramienta `Island`, sección "How It Works" (3 pasos), `FAQ` (acordeón), sección educativa "Why Responsive Typography Matters" con ejemplos de código y teaser hacia el blog.
  - `Blog` y `BlogArticle`: Listado y lectura de 6 artículos estáticos traducidos a 3 idiomas (`src/data/articles.js`), con tabla de contenidos y anclas por sección.
  - `Contact` y `PrivacyPolicy`: Páginas informativas con metadatos SEO por idioma.

---

## 2. Stack tecnológico y dependencias

Definido en [package.json](file:///home/sistemas/Documentos/Proyectos/css-text-lab/package.json):

| Área | Tecnología / Paquete | Versión | Notas |
| --- | --- | --- | --- |
| **UI / Core** | `react`, `react-dom` | `^19.2.0` | Sin React Compiler ni TypeScript |
| **Bundler** | `vite`, `@vitejs/plugin-react` | `^7.3.1`, `^5.1.1` | Configuración mínima en [vite.config.js](file:///home/sistemas/Documentos/Proyectos/css-text-lab/vite.config.js) |
| **Routing** | `react-router-dom` | `^7.13.1` | `BrowserRouter` con prefijo `/:lang` |
| **i18n** | `i18next`, `react-i18next`, `i18next-browser-languagedetector` | `^25.8.14`, `^16.5.4`, `^8.2.1` | Recursos JSON embebidos estáticamente (`src/language/{en,es,pt}.json`). `i18next-http-backend` (`^3.0.2`) figura en `dependencies` pero no se importa. |
| **SEO / Head** | `react-helmet-async` | `^3.0.0` | `HelmetProvider` en `src/main.jsx` y `<Helmet>` por página |
| **Iconos** | `lucide-react` | `^1.14.0` | Usado en `Navbar` y `ViewportPreview`; banderas, FAQ y botones de copia usan SVGs inline |
| **Estilos** | CSS plano modular | — | Variables CSS globales en `src/App.css` (tema oscuro `#1A1A1A` / `#2E2E2E`, fuente `Space Grotesk` en `index.html`) y reset en `src/index.css` |
| **Gestor / Linter** | `pnpm`, `oxlint` | `1.97.0` | Configuración en `.oxlintrc.json` (plugin `react`, env `browser`, ignora `dist`). Sin suite de tests configurada. |

---

## 3. Estructura de directorios y responsabilidades

```text
css-text-lab/
├── AGENTS.md                         # Reglas operativas obligatorias para agentes
├── CONTEXT.md                        # Documentación de arquitectura y contexto (este archivo)
├── .oxlintrc.json                    # Configuración de oxlint (plugin react, env browser)
├── index.html                        # Punto de entrada HTML (Google Font Space Grotesk, #root)
├── package.json                      # Dependencias y scripts (dev, build, lint, preview)
├── pnpm-lock.yaml / pnpm-workspace.yaml
├── vite.config.js                    # Configuración de Vite + @vitejs/plugin-react
├── SKILLS/
│   └── improve-react.md              # Skill de auditoría y planificación React
├── plans/                            # Planes de mejora generados tras la auditoría
│   ├── README.md
│   └── 001-*.md .. 006-*.md
└── src/
    ├── main.jsx                      # Render de React.StrictMode + HelmetProvider + i18n
    ├── App.jsx                       # Router, ScrollHandler y mapa de rutas
    ├── App.css                       # Tokens CSS (:root) y estilos base de body / .island-card
    ├── index.css                     # box-sizing, overflow-x: hidden, #faq scroll-margin-top
    ├── i18n.js                       # Inicialización de i18next (path -> localStorage -> navigator)
    ├── policies.md                   # Borrador markdown de política de privacidad
    ├── data/
    │   └── articles.js               # 6 artículos del blog en EN, ES y PT
    ├── language/
    │   ├── en.json                   # Traducciones en inglés (idioma fallback)
    │   ├── es.json                   # Traducciones en español
    │   └── pt.json                   # Traducciones en portugués
    ├── components/
    │   ├── FAQ.jsx / FAQ.css         # Acordeón de preguntas frecuentes
    │   ├── LanguageSelector.jsx / .css # Selector EN/ES/PT con banderas SVG e indicador deslizante
    │   └── layout/
    │       ├── Navbar.jsx / .css     # Cabecera sticky con auto-hide en scroll y drawer móvil
    │       ├── Footer.jsx / .css     # Pie de página con enlace a privacidad y copyright
    │       └── LanguageRoute.jsx     # Valida :lang contra ['en','es','pt'] y sincroniza i18n
    ├── features/
    │   └── typograghy-tool/          # (Nota: typo "typograghy" en el nombre del directorio)
    │       ├── Island.jsx / .css     # Contenedor principal de la herramienta
    │       ├── UnitConverter.jsx / .css
    │       ├── ClampGenerator.jsx / .css
    │       └── ViewportPreview.jsx / .css
    ├── hooks/
    │   ├── useClamp.js               # Estado de inputs y cálculo derivado de clamp()
    │   ├── useConverter.js           # Estado de conversión de unidades y viewport condicional
    │   ├── useViewportPreview.js     # Selección de fuente y carga dinámica de Google Fonts
    │   └── useScrollToHash.js        # Hook sin uso actual (código muerto)
    ├── utils/
    │   ├── clamp.js                  # calculateClamp y computeFontSizeAtViewport
    │   ├── convertions.js            # (Nota: typo "convertions") convertUnit, formatResult, UNITS
    │   ├── fonts.js                  # Catálogo GOOGLE_FONTS y loader con caché Set
    │   └── evaluateClamp.js          # Utilidad sin uso actual (código muerto)
    └── pages/
        ├── Home.jsx / .css
        ├── Blog.jsx / .css
        ├── BlogArticle.jsx
        ├── Contact.jsx / .css
        └── PrivacyPolicy.jsx / .css
```

---

## 4. Arquitectura, rutas y flujo de datos

### Enrutamiento e internacionalización
- **Rutas definidas en [src/App.jsx](file:///home/sistemas/Documentos/Proyectos/css-text-lab/src/App.jsx):**
  - `/` → redirige a `/en`.
  - `/:lang` → `Home`
  - `/:lang/contact` → `Contact`
  - `/:lang/privacy` → `PrivacyPolicy`
  - `/:lang/blog` → `Blog`
  - `/:lang/blog/:slug` → `BlogArticle`
  - `/contact`, `/privacy`, `/blog` → redirigen a `/en/*`.
- **Sincronización de idioma:** `LanguageRoute` valida que `:lang` pertenezca a `['en', 'es', 'pt']`; si es válido ejecuta `i18n.changeLanguage(lang)` y guarda en `localStorage.setItem('i18nextLng', lang)`. Si no es válido, navega a `/en`.
- **Scroll y anclas:** `ScrollHandler` en `src/App.jsx` escucha cambios de `location` para restaurar scroll guardado, desplazarse a `#hash` (con `setTimeout(..., 150)`) o volver arriba `(0, 0)`.

### Flujo de datos en la herramienta (`Island`)
- `UnitConverter` es autónomo: consume `useConverter()` → `convertUnit()` y `formatResult()` de `src/utils/convertions.js`.
- `ClampGenerator` consume `useClamp()` → `calculateClamp()` de `src/utils/clamp.js`. Actualmente envía el resultado hacia arriba a `Island` mediante un `useEffect` + callback `onClampChange`, y `Island` pasa `clampData` a `ViewportPreview` (que usa `useViewportPreview()` + `computeFontSizeAtViewport()`). *(Este patrón está marcado para refactorización en `plans/001-clamp-state-and-rem-math.md`.)*
- **Carga de fuentes:** `loadGoogleFont()` en `src/utils/fonts.js` inyecta `<link rel="stylesheet">` en `document.head` usando un `Set` en memoria para evitar duplicados.

---

## 5. Convenciones del repositorio y estado base

### Reglas de `AGENTS.md`
1. **Gestor de paquetes:** Toda dependencia debe instalarse con `pnpm`.
2. **Diseño responsivo:** Todo componente o vista debe garantizar que sea responsive para todos los dispositivos.
3. **Linting obligatorio:** Ejecutar `pnpm lint` (`oxlint .`) después de cada cambio.
4. **Build restringido:** Nunca ejecutar `build` salvo instrucción explícita del usuario.

### Estado base de salud (commit `6608be4`)
- **`pnpm lint` (`oxlint .`):** 0 errores, 2 advertencias (`src/components/layout/Footer.jsx:9` `react(purity)` y `src/features/typograghy-tool/ViewportPreview.jsx:38` `react(set-state-in-effect)`).
- **React Doctor (`v0.9.23`):** Puntuación **48/100 (`Critical`)** — 2 errores, 11 advertencias en 8 de 28 archivos analizados.
- **Hoja de ruta de mejoras:** Ver [plans/README.md](file:///home/sistemas/Documentos/Proyectos/css-text-lab/plans/README.md) para el índice priorizado de planes autocontenidos (`001` a `006`).
