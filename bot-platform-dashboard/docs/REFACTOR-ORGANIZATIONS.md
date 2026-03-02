# Refactor: Organizations (piloto) + extensión a todas las páginas

## Mejoras recientes (alineación con Configuración y landing)

- **Referencia de calidad:** El único componente que se mantiene como referencia de estilo es **Configuración** (settings): cards con `.card`, `.card-header`, `.card-title`, `.card-desc`, `.card-body`, listas `.info-list`, botones y alertas del sistema.
- **Contenido dentro de cards:** Se evita que texto o bloques se salgan de las cards: `overflow: hidden`, `min-width: 0`, `word-break` / `overflow-wrap` en cards y en celdas de tablas. Títulos y descripciones largas usan `text-overflow: ellipsis` o `-webkit-line-clamp` donde aplica.
- **Valores del backend/BD parseados:** No se muestran crudos (ej. `sales`, `SENT`, `PENDING`). Se usan pipes/labels en español:
  - `planLabel` — Facturación, Uso, Suscripción, Sidebar (Gratis, Inicial, etc.).
  - `botTypeLabel` — Bots, Dashboard, Analytics, Bot detail (Ventas, Atención al cliente, etc.).
  - `subscriptionStatusLabel` — Estado de suscripción (Prueba, Activa, etc.).
  - `deliveryStatusLabel` — Webhooks entregas (Enviado, Fallido, Pendiente).
  - `versionStatusLabel` — Bot detail versiones (Pendiente, Publicada, Fallida).
  - Facturación: `getStatusLabel` para estado de factura (Pagada, Pendiente, Fallida).
- **Botones unificados con landing/settings:** `.btn` con `border-radius: var(--radius-lg)`, `min-height: 40px`, `gap` para iconos. Primary con sombra suave; secondary con borde visible (`border: 1px solid var(--gray-300)`) para que no se vean planos. `.btn-sm` con `min-height: 32px`.
- **Estilos inline reemplazados:** Donde había `style="margin-top: ..."` se usan clases (ej. `modal-actions--top`, `section-title--spaced`).

---

## Extensión aplicada

El mismo patrón (page-shell + estados del sistema + CSS solo específico) se aplicó a:

- **Dashboard** — page-shell, state-loading, state-error, state-empty, empty-state__title/p. CSS: métricas, section, chart, bots-grid, bot-card, actions-grid, action-card.
- **Bots** — page-shell, page-header con subtítulo, state-loading, state-error, state-empty. CSS: filters, bots-grid, bot-card, limit-banner.
- **Bot detail** — page-shell, state-loading, state-error. CSS: bot-detail, tabs, tab-content, etc.
- **Bot form** — page-shell, state-loading. CSS: bot-form, form-section (sin duplicar .btn/.form global).
- **Subscription** — page-shell, page-header, state-loading. CSS: section, current-plan-card, plan-card, trial-banner, etc.
- **Analytics** — page-shell, state-loading, state-empty. CSS: usage-card, usage-bar, analytics-table, etc.

Se eliminaron los archivos CSS de layout que ya no se referencian: `main-layout.component.css`, `sidebar.component.css`, `header.component.css`.

---

# Refactor piloto: Organizations (detalle)

## ANTES

### HTML
- Contenedor: `class="organizations-page pages-common"` (dependía de `.pages-common` en `styles.css`).
- Estados: `.loading`, `.state--error`, `.empty-state` (clases distintas a otras páginas).
- Modal: estilos de modal definidos otra vez en el CSS del componente (overlay, content, form, actions).
- Botones: `.btn`, `.btn-primary`, `.btn-secondary` repetidos en el CSS del componente.

### CSS del componente (~26 líneas de duplicados)
- Redefinía `.page-header`, `.page-title`, `.page-subtitle`, `.loading`, `.empty-state`, `.state--error`.
- Redefinía `.modal-overlay`, `.modal-content`, `.modal-title`, `.modal-subtitle`, `.modal-form .form-group`, `.form-input`, `.form-hint`, `.form-error`, `.modal-actions`.
- Valores sueltos: `1rem`, `0.25rem`, `1.25rem`, `0.75rem`, `6px`, `var(--danger, #dc2626)` (variable inexistente).
- `max-width: 1200px` y `420px` para el modal duplicados respecto al sistema.

---

## DESPUÉS

### HTML
- Contenedor: `class="page-shell organizations-page"` (usa el layout unificado).
- Estados: `state-loading`, `state-error`, `state-empty` (mismas clases que el sistema).
- Modal: `modal-overlay`, `modal-content modal-content--narrow`, `modal-title`, `modal-subtitle`, `modal-form`, `form-group`, `form-input`, `form-error`, `modal-actions` (todas del sistema).
- Botones: `btn btn-primary`, `btn btn-secondary` (solo clases globales).
- Semántica: `<article>` para cada tarjeta de organización.

### CSS del componente (~45 líneas, solo negocio)
- **Solo se mantiene:** `.state-loading` (padding para skeleton), `.org-list` (grid), `.org-card` y BEM `.org-card__name`, `__slug`, `__meta`.
- Todo lo demás (page-header, títulos, estados, modal, formulario, botones) viene de:
  - `layout/page-shell.css`
  - `components/empty-state.css`
  - `components/modal.css`
  - `components/button.css`
  - `tokens/*.css`

---

## Qué mejoró

| Aspecto | Mejora |
|--------|--------|
| **Duplicación** | Se eliminaron ~80 líneas de CSS repetido (header, modal, form, btn) del componente. |
| **Consistencia** | Mismo look que Webhooks, API Keys, Invoices, Usage, Audit (mismo page-shell y estados). |
| **Mantenimiento** | Cambios de modal o botones se hacen en un solo lugar (sistema). |
| **Tokens** | Colores y espaciados vía variables (sin hex ni valores sueltos). |
| **Nomenclatura** | Estados unificados: `state-loading`, `state-error`, `state-empty`. |
| **Tema oscuro** | Funciona por variables en `themes/dark.css` sin selectores extra en la página. |
