# CONTEXT.md — CSS Text Lab (`Typography Tool`)

## 1. Resumen del sistema

- **Nombre del paquete:** `css-text-lab` (marca mostrada en la interfaz: **Typography Tool**).
- **Propósito:** Aplicación web SPA multiidioma (`en`, `es`, `pt`) orientada a desarrolladores frontend para diseñar tipografía fluida y responsiva.
- **Herramienta principal (`Island`):** Reúne tres módulos interactivos en una tarjeta central:
  1. **Unit Converter (`UnitConverter`):** Conversión instantánea entre `px`, `rem`, `em`, `pt`, `vh` y `vw`, con base fija de `16px` para `rem`/`em`, campos condicionales de ancho/alto de viewport validados para `vw`/`vh` (protegidos contra división por `0`) y botón de copia reutilizable (`CopyButton`).
  2. **Clamp Generator (`ClampGenerator`):** Generación de `font-size: clamp(min, ideal, max)` a partir de viewport mínimo/máximo (`px`) y tamaño de fuente mínimo/máximo (`px` o `rem`, con conversión correcta `rem` → `px` usando base `16px`), mostrando el desglose `Min / Ideal / Max` y copia al portapapeles.
  3. **Live Preview (`ViewportPreview`):** Vista previa en tiempo real con slider de ancho simulado (`350px`–`1400px`), botones de ajuste ±10px, cálculo del tamaño resultante y carga dinámica de 6 familias de Google Fonts más `system-ui`.
- **Páginas editoriales y legales:**
  - `Home`: Hero con la herramienta `Island`, sección "How It Works" (3 pasos), `FAQ` (acordeón accesible), sección educativa "Why Responsive Typography Matters" con ejemplos de código y teaser hacia el blog.
  - `Blog` y `BlogArticle`: Listado preordenado y lectura de 6 artículos estáticos traducidos a 3 idiomas (`src/data/articles.js`), con tabla de contenidos y anclas por sección.
  - `Contact` y `PrivacyPolicy`: Páginas informativas con metadatos SEO y `<html lang>` sincronizado por idioma.

---

## 2. Stack tecnológico y dependencias

Definido en [package.json](file:///home/sistemas/Documentos/Proyectos/css-text-lab/package.json):

| Área | Tecnología / Paquete | Versión | Notas |
| --- | --- | --- | --- |
| **UI / Core** | `react`, `react-dom` | `^19.2.0` | Sin React Compiler ni TypeScript |
| **Bundler** | `vite`, `@vitejs/plugin-react` | `^7.3.1`, `^5.1.1` | Configuración mínima en [vite.config.js](file:///home/sistemas/Documentos/Proyectos/css-text-lab/vite.config.js) |
| **Routing** | `react-router-dom` | `^7.13.1` | `BrowserRouter` con prefijo `/:lang` y ruta catch-all `*` |
| **i18n** | `i18next`, `react-i18next`, `i18next-browser-languagedetector` | `^25.8.14`, `^16.5.4`, `^8.2.1` | Recursos JSON embebidos estáticamente (`src/language/{en,es,pt}.json`) y `<Trans>` para texto enriquecido sin `dangerouslySetInnerHTML` |
| **SEO / Head** | `react-helmet-async` | `^3.0.0` | `HelmetProvider` en `src/main.jsx` y `<Helmet htmlAttributes={{ lang }}>` por página |
| **Iconos** | `lucide-react` | `^1.14.0` | Usado en `Navbar`, `ViewportPreview` y `CopyButton` |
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
├── plans/                            # Planes de mejora React (001–006 completados)
│   ├── README.md
│   └── 001-*.md .. 006-*.md
└── src/
    ├── main.jsx                      # Render de React.StrictMode + HelmetProvider + i18n
    ├── App.jsx                       # Router, ScrollHandler (con cleanup) y mapa de rutas
    ├── App.css                       # Tokens CSS (:root) y estilos base de body / .island-card
    ├── index.css                     # box-sizing, overflow-x: hidden, #faq scroll-margin-top
    ├── i18n.js                       # Inicialización de i18next (path -> localStorage -> navigator)
    ├── policies.md                   # Borrador markdown de política de privacidad
    ├── config/
    │   └── site.js                   # Constantes centralizadas SITE_CONFIG (name, url, email, idiomas)
    ├── data/
    │   └── articles.js               # 6 artículos del blog en EN, ES y PT
    ├── language/
    │   ├── en.json                   # Traducciones en inglés (idioma fallback)
    │   ├── es.json                   # Traducciones en español
    │   └── pt.json                   # Traducciones en portugués
    ├── components/
    │   ├── CopyButton.jsx / .css     # Botón de copia reutilizable con iconos lucide-react y diseño responsive
    │   ├── FAQ.jsx / FAQ.css         # Acordeón de preguntas frecuentes accesible (aria-labelledby)
    │   ├── LanguageSelector.jsx/.css # Selector EN/ES/PT con indicador deslizante
    │   └── layout/
    │       ├── Navbar.jsx / .css     # Cabecera sticky, auto-hide en scroll, drawer móvil con Escape y preservación de scrollY
    │       ├── Footer.jsx / .css     # Pie de página con enlace a privacidad y copyright
    │       └── LanguageRoute.jsx     # Valida :lang contra SITE_CONFIG.supportedLanguages y sincroniza i18n
    ├── features/
    │   └── typograghy-tool/          # (Nota: typo "typograghy" en el nombre del directorio)
    │       ├── Island.jsx / .css     # Contenedor principal; posee useClamp() y pasa props a hijos
    │       ├── UnitConverter.jsx/.css
    │       ├── ClampGenerator.jsx/.css
    │       └── ViewportPreview.jsx/.css
    ├── hooks/
    │   ├── useClamp.js               # Estado de inputs y cálculo derivado de clamp()
    │   ├── useConverter.js           # Estado de conversión de unidades y viewport validado
    │   ├── useCopyToClipboard.js     # Lógica de copia al portapapeles con cleanup de timeout
    │   └── useViewportPreview.js     # Selección de fuente y carga dinámica de Google Fonts
    ├── utils/
    │   ├── clamp.js                  # calculateClamp (px/rem) y computeFontSizeAtViewport
    │   ├── convertions.js            # (Nota: typo "convertions") convertUnit, formatResult, UNITS
    │   ├── date.js                   # formatArticleDate por locale
    │   └── fonts.js                  # Catálogo GOOGLE_FONTS y loader con caché Set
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
  - `*` → redirige a `/en` (`replace`).
- **Sincronización de idioma:** `LanguageRoute` valida `:lang` contra `SITE_CONFIG.supportedLanguages` (`['en', 'es', 'pt']`), ejecuta `i18n.changeLanguage(lang)` y persiste en `localStorage['i18nextLng']`; si el idioma no es válido redirige a `/en` con `{ replace: true }`.
- **Scroll y anclas:** `ScrollHandler` en `src/App.jsx` gestiona scroll guardado, anclas `#hash` (con `clearTimeout` en cleanup) y retorno al inicio `(0, 0)`.

### Flujo de datos en la herramienta (`Island`)
- `UnitConverter` es autónomo: consume `useConverter()` → `convertUnit()` y `formatResult()` de `src/utils/convertions.js`.
- `Island` posee `useClamp()` (que usa `calculateClamp()` de `src/utils/clamp.js`), pasa el estado y handlers por props a `ClampGenerator`, y deriva `clampData` con `useMemo` para `ViewportPreview` (sin `useEffect` de sincronización de estado).
- `ViewportPreview` gestiona el ancho simulado mediante estado vinculado a `rangeKey` (`${viewportMin}-${viewportMax}`) y delega la fuente a `useViewportPreview()` → `loadGoogleFont()` (`src/utils/fonts.js` con caché `Set`).

---

## 5. Convenciones del repositorio y estado de salud

### Reglas de `AGENTS.md`
1. **Gestor de paquetes:** Toda dependencia debe instalarse con `pnpm`.
2. **Diseño responsivo:** Todo componente o vista debe garantizar que sea responsive para todos los dispositivos.
3. **Linting obligatorio:** Ejecutar `pnpm lint` (`oxlint .`) después de cada cambio.
4. **Build restringido:** Nunca ejecutar `build` salvo instrucción explícita del usuario.

### Estado de salud actual (tras completar `plans/001`–`006`)
- **`pnpm lint` (`oxlint .`):** **0 errores y 0 advertencias** en 29 archivos.
- **React Doctor (`v0.9.23`):** Puntuación **87/100 (`Great`)** — **0 errores**, 1 advertencia descartada por diseño (`Contact.jsx:57` `duplicate-jsx-subtree`).
- **Historial de planes:** Ver [plans/README.md](file:///home/sistemas/Documentos/Proyectos/css-text-lab/plans/README.md) (los 6 planes están marcados como `COMPLETADO`, más oportunidades futuras opcionales).
