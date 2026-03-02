# Auditoría de diseño — Bot Platform Dashboard

## 1. Diagnóstico del estado actual

### 1.1 Problemas de diseño visual

| Problema | Ubicación | Detalle |
|----------|-----------|---------|
| **Títulos con tamaños distintos** | Dashboard vs resto de páginas | Dashboard: `1.75rem` / `font-weight: 700`; otras páginas: `var(--page-title-size)` (1.375rem) / 600. Falta jerarquía unificada. |
| **Cards con bordes inconsistentes** | Varios | `border: 1px solid rgba(0,0,0,0.04)` en dashboard/bots vs `var(--border-card)` en global. En modo oscuro algunos no reaccionan. |
| **Sombras duplicadas** | Dashboard, bots, api-keys | `box-shadow: 0 8px 24px rgba(0,0,0,0.06)` repetido; en otros `var(--card-shadow-hover)`. |
| **Botones con estilos distintos** | Login vs post-login | Login: gradiente, glow, `0.875rem 1.5rem`. Post-login: sólido, `var(--spacing-sm) var(--spacing-lg)`. Radio 0.5rem vs 8px/10px. |

### 1.2 Desalineaciones

- **Page header**: En organizations `align-items: flex-start`, en bots/api-keys `align-items: center`. El botón queda a distinta altura respecto al título.
- **Modal actions**: En organizations `gap: 0.75rem`, en global `.pages-common .modal-actions` `gap: var(--spacing-md)`, en confirm-modal `gap: var(--spacing-lg)`.
- **Content max-width**: Dashboard y contenido principal usan `--content-max-width: 1100px`; páginas comunes usan `max-width: 1200px`. Desalineación del ancho de contenido.

### 1.3 Inconsistencias en espaciados

- **Escala que no sigue 8pt**: Definido `--spacing-md: 0.75rem` (12px), `--spacing-xl: 1.25rem` (20px). En 8pt: 12px = 1.5 unidades, 20px = 2.5. No hay múltiplos claros de 8.
- **Valores sueltos**: En organizations: `gap: 1rem`, `margin-top: 1rem`, `0.25rem`, `1.25rem`, `0.75rem` sin variables. En modales: `padding: var(--spacing-xl)` en un sitio y `var(--spacing-3xl)` en otro.
- **Padding de modales**: organizations modal `padding: var(--spacing-xl)` y `max-width: 420px`; global `.pages-common .modal-content` `padding: var(--spacing-3xl)` y `max-width: 500px`.

### 1.4 Contrastes incorrectos

- **Gray-400 en modo claro**: Usado para texto secundario; en algunos fondos claros el ratio puede bajar de 4.5:1 (WCAG AA).
- **Badges**: Colores como `#1e40af` sobre `#dbeafe` están bien; pero `#831843` sobre `#fce7f3` puede fallar en AA en fuentes pequeñas.
- **Links en footer login**: `#a78bfa` sobre fondo oscuro: verificar contraste.
- **Settings panel-error**: `#991b1b` sobre `#fef2f2` — correcto; pero está hardcodeado en vez de variables semánticas.

### 1.5 Elementos sin estilos unificados

- **Breadcrumb**: Componente sin archivo CSS (solo `.ts`). Depende de estilos globales o heredados.
- **Skeleton**: Sin revisar si usa tokens; puede tener tamaños fijos.
- **Toast**: Estilos en componente; no comparte necesariamente la misma paleta de success/warning/error que el resto.
- **Form error**: Clase `.form-error` en organizations con `var(--danger, #dc2626)` pero `--danger` no existe en `:root` (sí `--error`).

### 1.6 Jerarquía visual incorrecta

- **Section titles**: En dashboard `1.25rem` para sección; en global `--section-title-size: 1.125rem`. Inconsistencia.
- **Empty state title**: En algunas páginas `1.25rem`, en global `.pages-common .empty-state__title` también `1.25rem` — correcto, pero el subtítulo a veces tiene más margen que en otras.
- **Métricas**: `.metric-card__value` usa `1.375rem` y en otro `var(--text-md)`. Debería ser una sola variable tipo `--display-sm` o similar.

### 1.7 Uso inconsistente de colores

- **Semánticos**: Se usa `--error` en la mayoría de sitios pero `--danger` en organizations y webhooks (no definido).
- **Badges de tipo de bot**: Mismos hex en dashboard, bots-page y bot-detail (`#dbeafe`, `#1e40af`, etc.) pero repetidos en cada CSS en lugar de variables (`--badge-sales-bg`, `--badge-sales-text`).
- **Success**: En login `rgba(34, 197, 94, ...)` (Tailwind green); en app `--success: #10b981`. No hay variable única para “success light” (ej. `--success-bg`).

### 1.8 Problemas de responsive

- **Breakpoint único 768px**: Casi todo usa `768px`; no hay escala (sm/md/lg/xl) ni variable `--breakpoint-md`.
- **Dashboard metrics**: A 900px pasa a 2 columnas y a 480px a 1. Otras páginas solo 768px. Sin sistema de breakpoints.
- **Modal en móvil**: Algunos modales `width: 90%`, otros sin max-width en móvil; padding a veces insuficiente.
- **Sidebar**: 260px fijo; en 768px se oculta. No hay breakpoint intermedio (tablet).

### 1.9 Estructura CSS deficiente

- **Duplicación masiva**: `.page-header`, `.page-title`, `.loading`, `.empty-state`, `.btn`, `.btn-primary`, `.btn-secondary`, `.modal-overlay`, `.modal-content`, `.form-group`, `.form-input` repetidos en 10+ archivos con pequeñas variaciones.
- **Especificidad alta**: `.settings-section .card`, `.pages-common .modal-content` obligan a repetir o anular en componentes.
- **Variables inexistentes**: Webhooks y otros usan `--radius-sm`, `--radius-md`, `--success-light`, `--border-input`, `--danger` que no existen en `:root`.
- **Nomenclatura mixta**: BEM en algunos (.org-card__name, .empty-state__title) y no-BEM en otros (.key-name, .bot-name, .page-title). Clases globales como `.page-title` pisan entre páginas.
- **Selector global en tema oscuro**: Lista larga de selectores `body.theme-dark .header, ...` que hay que mantener a mano; mejor usar variables y clases en componentes.

---

## 2. Patrones repetidos que deben ser diseño de sistema

1. **Page shell**: contenedor `max-width`, `margin: 0 auto`, `.page-header` (título + subtítulo + acción).
2. **Cards de contenido**: fondo superficie, borde, radio, sombra, padding.
3. **Estados de lista**: loading (skeleton), empty, error con mismo layout (centrado, ícono/texto, CTA).
4. **Modales**: overlay + content + title + form + actions.
5. **Formularios**: form-group, label, input, hint, error.
6. **Botones**: primary, secondary, danger, ghost, sm; con y sin spinner.
7. **Badges**: estado (active/inactive) y tipo (sales, customer_service, etc.).
8. **Tablas**: wrap, data-table, th/td con mismo padding y bordes.
9. **Layout dashboard**: sidebar 260px + main-content + content-area con padding.

---

## 3. Propuesta de arquitectura visual

### 3.1 Capas

```
┌─────────────────────────────────────────────────────────────┐
│  Design tokens (variables CSS)                                │
│  spacing (8pt), color, typography, radius, shadow, breakpoint │
├─────────────────────────────────────────────────────────────┤
│  Base / reset (body, tipografía base, links)                  │
├─────────────────────────────────────────────────────────────┤
│  Layout (sidebar, main-content, content-area, page-shell)     │
├─────────────────────────────────────────────────────────────┤
│  Componentes reutilizables (card, btn, form, modal, badge)   │
├─────────────────────────────────────────────────────────────┤
│  Páginas (solo composición + variantes específicas)           │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Estructura de archivos recomendada (sin Tailwind)

```
src/
  styles/
    tokens/
      spacing.css      # 8pt scale
      color.css        # palette + semantic
      typography.css
      radius.css
      shadow.css
      breakpoints.css  # media query vars o mixins (si SCSS)
    base/
      reset.css
      body.css
    layout/
      page-shell.css
      sidebar.css
      header.css
    components/
      card.css
      button.css
      form.css
      modal.css
      badge.css
      table.css
      empty-state.css
    themes/
      dark.css
  app/ ...
```

En `angular.json`, en `styles` incluir en orden: tokens → base → layout → components → themes, y al final el actual `styles.css` reducido o eliminado.

### 3.3 Design tokens (resumen)

- **Spacing**: 0, 4, 8, 12, 16, 24, 32, 40, 48, 64 px (0, 0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4 rem).
- **Color**: primario, secundario, success, warning, error + escala gray + superficies + bordes. Variantes “on-surface”, “muted”, “bg-soft” para badges.
- **Tipografía**: --font-sans; --text-xs/sm/base/lg; --heading-h1/h2/h3; --line-height-tight/normal/relaxed.
- **Radius**: --radius-sm (6px), --radius-md (8px), --radius-lg (12px), --radius-xl (16px).
- **Shadow**: --shadow-sm, --shadow-md, --shadow-lg.
- **Breakpoints**: --bp-sm 640px, --bp-md 768px, --bp-lg 1024px, --bp-xl 1280px (solo como referencia; en CSS puro se usan media queries directas o container queries).

---

## 4. Plan de refactor paso a paso

### Fase 1 — Tokens y base (sin romper nada)

1. Crear `src/styles/tokens/spacing.css` con escala 8pt y reemplazar en `styles.css` las `--spacing-*` por import.
2. Crear `tokens/color.css` con toda la paleta y semánticos; añadir `--danger` como alias de `--error` y `--success-light`, `--radius-sm`, `--radius-md`, `--border-input`.
3. Crear `tokens/typography.css`, `radius.css`, `shadow.css`.
4. En `styles.css` dejar solo imports + reset + body (y lo que no se haya movido aún). Comprobar que el tema oscuro sigue funcionando.

### Fase 2 — Layout y componentes globales

5. Extraer a `layout/page-shell.css` las clases `.page-shell`, `.page-header`, `.page-title`, `.page-subtitle` y un único contenedor de ancho (`--content-max-width` unificado a 1200px o 1100px según decisión).
6. Extraer a `components/modal.css` un único bloque `.modal-overlay`, `.modal-content`, `.modal-title`, `.modal-actions` y usarlo desde páginas y confirm-modal.
7. Extraer a `components/button.css` todas las variantes `.btn`, `.btn-primary`, etc., y a `components/form.css` `.form-group`, `.form-label`, `.form-input`, `.form-hint`, `.form-error`.
8. Extraer a `components/card.css` `.app-card` y variantes (metric-card, bot-card, api-key-card) usando clases compuestas (card + card--metric, etc.).
9. Extraer empty-state y loading a `components/empty-state.css` y usarlos desde todas las páginas.

### Fase 3 — Páginas

10. Por cada página: eliminar CSS duplicado y usar solo clases del sistema (page-shell, card, btn, form, modal, empty-state).
11. Unificar nomenclatura: BEM para bloques de página (ej. `.org-list`, `.org-card`, `.org-card__name`) y clases de sistema para lo común.
12. Revisar responsive: mismo breakpoint para page-header (ej. 768px) y márgenes/paddings con tokens.

### Fase 4 — Tema oscuro y accesibilidad

13. Mover todas las sobreescrituras de tema oscuro a `themes/dark.css` usando solo variables (evitar listas largas de selectores).
14. Revisar contraste (WCAG AA) en badges, links y textos secundarios; ajustar variables si hace falta.
15. Añadir focus-visible y estados de foco consistentes en botones y inputs.

---

## 5. Dos caminos posibles

### Opción A — Migrar a Tailwind CSS

**Ventajas en este proyecto**

- Elimina la duplicación de utilidades (margin, padding, flex, grid, colores) y reduce archivos CSS por componente.
- Breakpoints y diseño responsive unificados (`sm:`, `md:`, `lg:`).
- Design tokens configurables en `tailwind.config.js` (colores, spacing 8pt, radius, shadow) y uso consistente.
- Buen soporte para Angular 19 con standalone; no depende de módulos.
- Purge/JIT reduce el CSS final a lo usado.

**Desventajas**

- Curva de aprendizaje si el equipo no conoce Tailwind.
- Los estilos pasan al HTML (clases largas); algunos prefieren CSS en archivos.
- Migración: hay que tocar todos los templates y eliminar o reducir CSS de componentes; es invasiva pero se puede hacer por fases (layout primero, luego páginas).
- Conflictos posibles con estilos globales existentes hasta que se eliminen.

**Invasividad**

- Alta: afecta a 28+ archivos CSS y a todos los HTML que usen clases. Recomendable hacer por fases (tokens + layout, luego componentes comunes, luego páginas una a una).

**Estructura proyecto con Tailwind**

```
src/
  app/
    components/
      layout/     → clases Tailwind en template + tailwind.config theme
      common/
    pages/        → idem
  styles/
    styles.css    → @tailwind base; @tailwind components; @tailwind utilities;
                    + componentes con @layer components (card, btn, modal)
tailwind.config.js  → theme.extend con design tokens
```

**Para un dashboard SaaS**

- Conviene: consistencia rápida, menos CSS custom, prototipado ágil. Ideal si el equipo acepta utility-first.

---

### Opción B — CSS tradicional con design tokens y capas

**Ventajas**

- Sin nueva dependencia; solo reorganizar y crear tokens.
- Estilos siguen en archivos CSS; separación clara de responsabilidades.
- Menos invasivo: se puede refactorizar por capas (tokens → layout → componentes) sin tocar HTML al principio.
- Control total sobre nombres de clases y especificidad.

**Desventajas**

- Hay que mantener a mano las utilidades (o crear un set pequeño de clases .mt-4, .flex, etc. si se desea).
- Responsive sigue con media queries en varios archivos a menos que se centralice en layout/ y components/.

**Invasividad**

- Media: sobre todo en `styles.css` y en eliminar duplicados de componentes; los HTML cambian poco (solo clases donde se unifiquen nombres).

**Estructura**

- La ya descrita en 3.2: `styles/tokens`, `base`, `layout`, `components`, `themes`.

**Para un dashboard SaaS**

- Conviene si se quiere evitar Tailwind y tener un sistema estable a largo plazo con tokens claros y menos “magia”.

---

## 6. Recomendación

- **A corto plazo (sin cambiar de stack)**: Aplicar **Opción B**: tokens + capas + eliminar duplicación. Corregir variables inexistentes (`--radius-sm`, `--danger`, `--success-light`, `--border-input`) y unificar `--content-max-width` y estilos de page-header/modal/btn.
- **Si el equipo acepta Tailwind**: **Opción A** acelera consistencia y mantenimiento; hacer migración por fases empezando por layout y design tokens en `tailwind.config.js`.

En ambos casos, el siguiente paso concreto es: **definir tokens (8pt, colores, radius, shadows) y aplicarlos en un solo componente piloto (por ejemplo Organizations)** para validar la estructura antes de extenderla al resto.

---

## 7. Malas prácticas detectadas (explícitas)

1. **Variables CSS inexistentes**: Uso de `--radius-sm`, `--radius-md`, `--success-light`, `--border-input`, `--danger` sin definición en `:root`.
2. **Duplicación de bloques completos**: Mismo bloque de modal/empty-state/loading/btn en múltiples componentes.
3. **Max-width distinto**: 1100px vs 1200px sin criterio único.
4. **Escala de espaciado no 8pt**: 0.75rem, 1.25rem sin correspondencia con 8/16/24/32.
5. **Nomenclatura incoherente**: BEM en unos archivos y nombres planos en otros; clases globales que afectan a todas las páginas (`.page-title`).
6. **Tema oscuro acoplado**: Lista larga de selectores en `body.theme-dark` en vez de que cada componente use variables que el tema redefine.
7. **Colores hex en componentes**: Badges y estados con hex fijos en lugar de variables semánticas.
8. **Breakpoints sin sistema**: 480px, 768px, 900px sin variables ni documentación.

---

## 8. Siguiente paso aplicado

En este repo se ha añadido:

- `src/styles/tokens/` con spacing (8pt), color, typography, radius, shadow.
- Refactor del componente **Organizations** como ejemplo: uso de page-shell, card, btn, modal y empty-state del sistema, con CSS del componente reducido a lo específico (`.org-list`, `.org-card`).
- Sección en este documento o en `TAILWIND-SETUP.md` con configuración Tailwind para Angular 19 y design tokens por si se elige Opción A más adelante.

Con esto tienes diagnóstico, arquitectura, plan por fases, dos caminos comparados y ejemplo real aplicado.
