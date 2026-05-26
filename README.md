# Botly — Dashboard (Frontend)

Dashboard web de Botly: plataforma SaaS multi-tenant de bots con IA para WhatsApp,
Telegram y web. Construido en **Angular 19** (standalone components) con
**runtime config** para usar el mismo bundle en dev/staging/prod.

**Última actualización:** Mayo 2026

> El backend (microservicios Spring Boot, gateway, observabilidad, deploy)
> vive en el repo hermano `plataforma-de-bots/`. Ver
> [`../plataforma-de-bots/docs/`](../plataforma-de-bots/docs/) para arquitectura,
> deployment y operación de toda la plataforma.

---

## Stack

- **Angular 19.1** (standalone components, control flow nuevo, `provideRouter` con `withComponentInputBinding`).
- **TypeScript 5.7**.
- **RxJS 7.8**.
- **HttpClient** con interceptor de auth (JWT + refresh automático).
- **Runtime config** (`/assets/config.json`) cargado por `APP_INITIALIZER` antes del bootstrap → el mismo bundle se puede deployar contra distintos backends sin rebuild.
- **Docker multi-stage** (Node 20 build → Nginx 1.27 runtime) con entrypoint que reescribe `config.json` desde env vars.

---

## Estructura

```
bot-platform-dashboard/
├── src/
│   ├── app/
│   │   ├── app.routes.ts            # Rutas (públicas, protegidas por authGuard, super-admin)
│   │   ├── app.config.ts            # provideRouter + HttpClient + APP_INITIALIZER (runtime config)
│   │   ├── components/common/       # Componentes reutilizables (ver abajo)
│   │   ├── guards/                  # authGuard, guestGuard, superAdminGuard
│   │   ├── pages/                   # Páginas de ruta (landing, dashboard, admin, etc.)
│   │   ├── pipes/                   # botTypeLabel, planLabel, etc.
│   │   ├── services/                # auth, api, runtime-config, subscription, plans-public, etc.
│   │   └── models/                  # Tipos de dominio (Bot, Subscription, Invoice…)
│   ├── assets/
│   ├── index.html                   # Meta tags, OpenGraph, Twitter cards, lang=es
│   └── styles.css
├── public/
│   └── assets/config.json           # Runtime config DEV (apiBaseUrl, apiVersionPrefix, …)
├── docker/
│   └── entrypoint.sh                # Inyecta config.json desde env vars en runtime
├── nginx/
│   └── nginx.conf                   # Config nginx (gzip, fallback SPA, cache de assets)
├── Dockerfile                       # Multi-stage: Node 20 build → Nginx 1.27 runtime
└── package.json
```

### Componentes reutilizables (`src/app/components/common/`)

- **`brand-logo`** — Logo unificado (Botly) con variantes `light/dark` y tamaños `sm/md/lg`. Usado en landing, auth, legal, contact.
- **`demo-modal`** — Modal con conversación bot/usuario animada en WhatsApp. Cerrable con Escape, click backdrop o botón.
- **`password-input`** — Input de password con toggle show/hide, `ControlValueAccessor` para integrar con Reactive Forms.
- **`cookie-banner`** — Banner de consentimiento minimalista. Solo cookies funcionales, persiste decisión en `localStorage`.
- **`confirm-modal`** — Modal genérico de confirmación.
- **`loading-spinner`** — Spinner accesible.
- **`page-header`** — Header consistente para páginas del dashboard.
- **`skeleton`** — Skeleton loaders para listas/tarjetas.
- **`toast`** — Notificaciones de éxito/error/warning vía `NotificationService`.

### Guards

- **`authGuard`** — Bloquea rutas privadas si no hay JWT válido.
- **`guestGuard`** — Redirige a `/dashboard` si ya estás logueado (login, register, reset password, landing).
- **`superAdminGuard`** — Solo permite `ROLE_SUPER_ADMIN` para rutas `/admin/**`.

### Servicios

- `AuthService` + `auth.interceptor.ts` — login/register/refresh, inyecta `Authorization: Bearer …`.
- `RuntimeConfigService` — carga `/assets/config.json` al boot; expone `apiBaseUrl`, `apiVersionPrefix`.
- `ApiService` — wrapper de `HttpClient` que construye URLs con la versión.
- `PlansPublicService` — catálogo público de planes (`/api/v1/subscriptions/plans/catalog`), con fallback estático si el backend no responde.
- `SubscriptionService` / `BotService` / `OrganizationService` / `WebhookService` / `KnowledgeService` / `AnalyticsService` / `IntegrationService` / `AutomationService` / `CrmService` / `AuditService` / `ApiKeyService` / `AdminService` / `NotificationService` / `SidebarService` / `ThemeService`.

---

## Páginas (rutas)

### Públicas
- `/` — Landing (hero, cómo funciona, tipos de bots, integraciones, planes, casos de uso, FAQ).
- `/login`, `/register`, `/forgot-password`, `/reset-password`.
- `/terms`, `/privacy` — Páginas legales (variant-driven con `withComponentInputBinding`).
- `/contact` — Formulario de contacto (submit por `mailto:` hoy; cuando exista `POST /api/v1/contact` se cambia el handler).

### Dashboard (requiere `authGuard`)
- `/dashboard` — Métricas y resumen.
- `/bots` (lista) + `/bots/new` + `/bots/:id` + `/bots/:id/config` — CRUD completo de bots.
- `/api-keys` — Gestión de API keys.
- `/subscription` — Plan actual, cambio de plan, integración MercadoPago.
- `/billing` — Facturas + descarga PDF.
- `/usage` — Mensajes, bots, límites, desglose por bot/API key.
- `/analytics` — Métricas avanzadas.
- `/inbox` — Conversaciones recientes.
- `/organizations` (lista) + `/organizations/:id` — Multi-tenant: organizaciones y miembros.
- `/webhooks` — Configuración de webhooks salientes.
- `/integrations` — Canales (WhatsApp, Telegram, Web).
- `/audit` — Log de auditoría.
- `/crm` — Contactos y conversaciones.
- `/automation` — Reglas (trigger + acciones).
- `/settings/account`, `/settings/security` — Configuración propia + GDPR (export, delete).

### Super Admin (requiere `superAdminGuard`)
- `/admin`, `/admin/users`, `/admin/users/:id`, `/admin/organizations`, `/admin/subscriptions`, `/admin/bots`, `/admin/payments`.

---

## Cómo correr localmente

### Opción A — `ng serve` (recomendado para iterar en frontend)

```bash
cd bot-platform-dashboard
npm install
npm start          # abre http://localhost:4200
```

Si querés que el frontend pegue al stack dockerizado del backend, levantalo aparte
sin frontend:

```bash
cd ../plataforma-de-bots
./scripts/dev-up.sh --no-frontend
```

El `config.json` de `public/assets/` ya apunta a `http://localhost:8080` (el API gateway).

### Opción B — Todo en Docker

```bash
cd ../plataforma-de-bots
./scripts/dev-up.sh
```

Frontend disponible en `http://localhost:4200` (servido por nginx del container `frontend`).

Más detalle en
[`../plataforma-de-bots/docs/LOCAL_DEVELOPMENT.md`](../plataforma-de-bots/docs/LOCAL_DEVELOPMENT.md).

---

## Build y deploy

### Build local

```bash
npm run build                 # ng build (production por defecto)
npm run watch                 # ng build --watch en modo development
```

Output: `dist/bot-platform-dashboard/browser/`.

### Imagen Docker

El `Dockerfile` es multi-stage: build con Node 20 + runtime con Nginx 1.27.

```bash
docker build -t botly-frontend .
docker run --rm -p 8080:80 \
  -e API_BASE_URL=https://api.tu-dominio.com \
  -e API_VERSION_PREFIX=/api/v1 \
  botly-frontend
```

El entrypoint `docker/entrypoint.sh` reescribe `/usr/share/nginx/html/assets/config.json`
con esas env vars antes de arrancar nginx, así el mismo bundle vive en dev/staging/prod
sin rebuild.

Variables soportadas por el entrypoint:

| Variable | Default | Descripción |
| --- | --- | --- |
| `API_BASE_URL` | `""` (mismo origen) | URL del API Gateway. |
| `AUTH_API_BASE_URL` | `=API_BASE_URL` | URL del auth (normalmente el mismo gateway). |
| `API_VERSION_PREFIX` | `/api/v1` | Prefijo versionado. |

### Deploy a producción

Ver guías en el repo backend:

- [`../plataforma-de-bots/docs/DEPLOYMENT_GUIDE.md`](../plataforma-de-bots/docs/DEPLOYMENT_GUIDE.md) — paso a paso para VM (provisioning, TLS con Caddy, backups).
- [`../plataforma-de-bots/docs/PREPRODUCCION.md`](../plataforma-de-bots/docs/PREPRODUCCION.md) — checklist de variables y secretos.

---

## Testing

```bash
npm test                      # Karma + Jasmine
```

---

## Convenciones

- **Standalone components** en todos los pages y componentes nuevos. Sin `NgModule` salvo para terceros que lo requieran.
- **Reactive Forms** + `ControlValueAccessor` para inputs custom (ver `password-input`).
- **OnPush** y `signal` cuando aplica para performance.
- **Memory leaks**: todos los `subscribe`, `setInterval`, `IntersectionObserver`, `requestAnimationFrame` y listeners de `window` se limpian en `ngOnDestroy`. La landing tiene esto formalizado.
- **Accesibilidad**: roles ARIA en modales, `aria-expanded` en acordeones (FAQ), `focus-visible` en interactivos, hamburger del header con `aria-controls`/`aria-expanded`.
- **Reduced motion**: `prefers-reduced-motion` desactiva partículas, typing animation y orbes.
- **SEO**: `index.html` con meta description, keywords, Open Graph + Twitter cards, `lang="es"`.

---

## Documentación adicional

- Arquitectura general → [`../plataforma-de-bots/docs/ARCHITECTURE.md`](../plataforma-de-bots/docs/ARCHITECTURE.md)
- Mapa del workspace → [`../plataforma-de-bots/docs/WORKSPACE_MAP.md`](../plataforma-de-bots/docs/WORKSPACE_MAP.md)
- Plan de alineación frontend ↔ backend → [`../plataforma-de-bots/docs/FRONTEND_ALIGNMENT_PLAN.md`](../plataforma-de-bots/docs/FRONTEND_ALIGNMENT_PLAN.md)
- Referencia de API para el portal del developer → [`../plataforma-de-bots/docs/DEVELOPER_PORTAL_API_REFERENCE.md`](../plataforma-de-bots/docs/DEVELOPER_PORTAL_API_REFERENCE.md)
