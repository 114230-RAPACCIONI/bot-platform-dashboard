# Opción A: Migración a Tailwind CSS (Angular 19)

Configuración óptima para Angular 19 con design tokens (colores, spacing 8pt, radius, shadows) y estructura recomendada para el dashboard.

---

## 1. Instalación

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init
```

En Angular 19 con builder `application`, PostCSS se usa automáticamente si existe `postcss.config.js` en la raíz.

---

## 2. postcss.config.js

```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

---

## 3. tailwind.config.js — Design tokens

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  darkMode: 'class', // usar class="theme-dark" en body o en un contenedor
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6366f1',
          dark: '#4f46e5',
        },
        secondary: '#8b5cf6',
        surface: {
          DEFAULT: 'var(--surface)',
          card: 'var(--surface-card)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1.25' }],
        sm: ['0.8125rem', { lineHeight: '1.4' }],
        base: ['0.9375rem', { lineHeight: '1.5' }],
        md: ['1rem', { lineHeight: '1.5' }],
        lg: ['1.0625rem', { lineHeight: '1.4' }],
        'heading-h1': ['1.375rem', { lineHeight: '1.35', letterSpacing: '-0.02em' }],
        'heading-h2': ['1.25rem', { lineHeight: '1.35' }],
        'heading-h3': ['1.125rem', { lineHeight: '1.4' }],
      },
      spacing: {
        '0': '0',
        '1': '0.25rem',   // 4px
        '2': '0.5rem',    // 8px
        '3': '0.75rem',   // 12px
        '4': '1rem',      // 16px
        '5': '1.25rem',   // 20px
        '6': '1.5rem',    // 24px
        '8': '2rem',      // 32px
        '10': '2.5rem',   // 40px
        '12': '3rem',     // 48px
        '16': '4rem',     // 64px
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '8px',
        md: '8px',
        lg: '12px',
        xl: '16px',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(0, 0, 0, 0.04)',
        DEFAULT: '0 1px 3px rgba(0, 0, 0, 0.05), 0 2px 8px rgba(0, 0, 0, 0.04)',
        md: '0 1px 3px rgba(0, 0, 0, 0.05), 0 2px 8px rgba(0, 0, 0, 0.04)',
        lg: '0 4px 12px rgba(0, 0, 0, 0.06), 0 2px 6px rgba(0, 0, 0, 0.04)',
      },
      maxWidth: {
        content: '1200px',
        'modal-sm': '420px',
        'modal': '500px',
      },
    },
  },
  plugins: [],
};
```

---

## 4. styles.css con Tailwind

Reemplazar el inicio de `src/styles.css` por:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Design tokens que dependen de tema (modo oscuro) se mantienen en CSS */
@import 'styles/tokens/color.css';

@layer base {
  body {
    @apply font-sans text-base bg-gray-50 text-gray-900 antialiased;
  }
}

@layer components {
  /* Card base para dashboard */
  .app-card {
    @apply bg-surface-card rounded-lg p-5 shadow-md border border-gray-200/60 text-gray-900;
  }
  /* Page shell */
  .page-shell {
    @apply max-w-content mx-auto;
  }
  .page-shell .page-header {
    @apply flex justify-between items-start flex-wrap gap-4 mb-5;
  }
  .page-shell .page-title {
    @apply text-heading-h1 font-semibold text-gray-900 m-0 tracking-tight;
  }
  .page-shell .page-subtitle {
    @apply mt-1 text-sm text-gray-600 m-0;
  }
  /* Modal */
  .modal-overlay {
    @apply fixed inset-0 bg-black/40 flex items-center justify-center z-[1000] p-4;
  }
  .modal-content {
    @apply bg-surface-card rounded-lg shadow-lg border border-gray-200/60 text-gray-900 p-8 max-w-modal w-full max-h-[90vh] overflow-y-auto;
  }
  .modal-title {
    @apply text-heading-h3 font-semibold m-0 mb-4 text-gray-900;
  }
  .modal-actions {
    @apply flex gap-3 justify-end mt-6;
  }
  /* Buttons */
  .btn {
    @apply inline-flex items-center justify-center px-5 py-3 rounded-md text-sm font-semibold border-0 cursor-pointer transition-colors;
  }
  .btn-primary {
    @apply bg-primary text-white;
  }
  .btn-primary:hover:not(:disabled) {
    @apply bg-primary-dark;
  }
  .btn-secondary {
    @apply bg-gray-100 text-gray-700;
  }
  .btn-secondary:hover:not(:disabled) {
    @apply bg-gray-200;
  }
}
```

El resto del archivo (reset, `.settings-section`, `.pages-common` para tablas, tema oscuro) puede quedarse en CSS tradicional o migrarse poco a poco.

---

## 5. Estructura del proyecto con Tailwind

```
src/
  app/
    components/
      layout/          → clases Tailwind en template (flex, grid, gap-4, etc.)
      common/
    pages/
      organizations-page/
        organizations-page.component.html   → Tailwind utilities + componentes @layer
        organizations-page.component.ts
  styles/
    styles.css         → @tailwind + @layer components + tokens/color.css
    tokens/
      color.css        → :root y body.theme-dark (variables que Tailwind no cubre)
tailwind.config.js     → theme.extend con spacing, colors, radius, shadow
postcss.config.js
```

---

## 6. Ejemplo de template (Organizations) con Tailwind

```html
<div class="page-shell max-w-content mx-auto">
  <header class="flex justify-between items-start flex-wrap gap-4 mb-5">
    <div>
      <h1 class="text-heading-h1 font-semibold text-gray-900 m-0 tracking-tight">Organizaciones</h1>
      <p class="mt-1 text-sm text-gray-600 m-0">Tus workspaces y equipos.</p>
    </div>
    <button type="button" class="btn btn-primary" (click)="openCreateModal()">Crear organización</button>
  </header>

  <div *ngIf="isLoading" class="flex flex-col items-center justify-center p-10 bg-surface-card rounded-lg shadow-md border border-gray-200/60 text-gray-500 text-sm">
    <app-skeleton-blocks variant="list" />
  </div>

  <div *ngIf="!isLoading && errorMessage" class="rounded-lg p-10 text-center bg-red-50 border border-red-200 text-red-800 text-sm">
    <p>{{ errorMessage }}</p>
    <button type="button" class="btn btn-secondary mt-4" (click)="loadOrganizations()">Reintentar</button>
  </div>

  <div *ngIf="!isLoading && !errorMessage && organizations.length === 0" class="rounded-lg p-10 text-center bg-surface-card shadow-md border border-gray-200/60">
    <h3 class="text-heading-h2 font-semibold text-gray-900 m-0 mb-2">Sin organizaciones</h3>
    <p class="m-0 mb-6 text-gray-600 text-sm">Creá tu primera organización.</p>
    <button type="button" class="btn btn-primary" (click)="openCreateModal()">Crear mi primera organización</button>
  </div>

  <div *ngIf="!isLoading && !errorMessage && organizations.length > 0" class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
    <article *ngFor="let org of organizations" (click)="goToDetail(org.id)"
             class="p-5 bg-surface-card rounded-lg border border-gray-200/60 cursor-pointer hover:border-primary hover:shadow-lg transition-all">
      <h3 class="m-0 mb-2 text-heading-h2 font-semibold text-gray-900">{{ org.name }}</h3>
      <p class="m-0 text-sm text-gray-600">{{ org.slug }}</p>
      <p class="mt-3 m-0 text-sm text-gray-500">Creada: {{ org.createdAt | date:'short' }}</p>
    </article>
  </div>

  <div *ngIf="showCreateModal" class="modal-overlay" (click)="closeCreateModal()">
    <div class="modal-content max-w-modal-sm" (click)="$event.stopPropagation()">
      <h2 class="modal-title">Crear organización</h2>
      <p class="m-0 mb-6 text-sm text-gray-600">La organización te permite invitar miembros y gestionar bots.</p>
      <form [formGroup]="createForm" (ngSubmit)="onCreate()" class="space-y-4">
        <div>
          <label for="org-name" class="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
          <input id="org-name" type="text" formControlName="name" class="w-full px-3 py-2 border border-gray-200 rounded-md text-base"
                 placeholder="Mi Empresa S.A." (input)="onNameChange()" />
          <div *ngIf="createForm.get('name')?.invalid && createForm.get('name')?.touched" class="text-xs text-red-600 mt-1">...</div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" (click)="closeCreateModal()" [disabled]="isCreating">Cancelar</button>
          <button type="submit" class="btn btn-primary" [disabled]="createForm.invalid || isCreating">Crear organización</button>
        </div>
      </form>
    </div>
  </div>
</div>
```

El CSS del componente puede quedar vacío o solo con variantes muy específicas.

---

## 7. Ventajas / desventajas y conveniencia

| Aspecto | Ventaja | Desventaja |
|--------|---------|------------|
| **Consistencia** | Una sola fuente de verdad en `tailwind.config.js` (spacing 8pt, radius, shadows). | Hay que disciplinar el uso de clases (evitar valores arbitrarios). |
| **Dashboard** | Ideal para layouts flex/grid y estados (loading, empty, error) con utilidades. | Algunos componentes complejos pueden necesitar @layer components. |
| **Migración** | Se puede hacer por fases: primero config + layout, luego páginas una a una. | Invasiva: toca HTML y reduce/elimina CSS por componente. |
| **Tema oscuro** | `dark:` con `darkMode: 'class'`; variables en `color.css` para superficies. | Hay que aplicar `theme-dark` en body y usar `dark:` en Tailwind o variables CSS. |

Para un SaaS dashboard, Tailwind acelera el desarrollo y mantiene el diseño alineado con los tokens; la migración vale la pena si el equipo acepta utility-first.

---

## 8. No mezclar innecesariamente

- **Usar Tailwind** para: layout (flex, grid, gap, margin, padding), colores de texto/fondo, radius, shadow, responsive (sm:/md:/lg:).
- **Mantener en CSS** (o @layer components): variables de tema (--surface-card, --border-card) que cambian con modo oscuro, y componentes muy repetidos (`.btn`, `.modal-content`) como en el ejemplo de `@layer components`.
- **Evitar**: duplicar el mismo valor en Tailwind y en un archivo .css del componente; elegir uno (preferible Tailwind para spacing/color/radius).
