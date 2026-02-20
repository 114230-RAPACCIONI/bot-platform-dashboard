# 🎨 Especificación Completa del Frontend - Bot Platform

## 📋 Índice

1. [Visión General del Producto](#visión-general-del-producto)
2. [Arquitectura y Stack Tecnológico](#arquitectura-y-stack-tecnológico)
3. [Flujo Completo del Usuario](#flujo-completo-del-usuario)
4. [Pantallas y Componentes](#pantallas-y-componentes)
5. [Integración con Backend](#integración-con-backend)
6. [Estados y Validaciones](#estados-y-validaciones)
7. [Diseño y UX](#diseño-y-ux)

---

## 🎯 Visión General del Producto

**Bot Platform** es una plataforma SaaS que permite a empresas crear, configurar y usar bots especializados con IA para diferentes propósitos (ventas, atención al cliente, cobranzas, turnos, soporte técnico).

### **Modelo de Negocio**
- **SaaS por suscripción**: Planes mensuales/anuales
- **Multi-tenant**: Cada cliente tiene su espacio aislado
- **Bots configurables**: Sin necesidad de código
- **Planes escalables**: FREE → STARTER → PROFESSIONAL → ENTERPRISE

### **Tipos de Bots Disponibles**
- **SALES**: Bot de ventas y generación de leads
- **CUSTOMER_SERVICE**: Atención al cliente
- **COLLECTIONS**: Gestión de cobranzas
- **APPOINTMENTS**: Turnos y citas
- **TECH_SUPPORT**: Soporte técnico
- **GENERAL**: Bot genérico

---

## 🏗️ Arquitectura y Stack Tecnológico

### **Recomendaciones de Stack**

**Opciones sugeridas:**
- **React + TypeScript** (recomendado)
- **Next.js** (si se necesita SSR/SEO para landing)
- **Vue.js + TypeScript** (alternativa)
- **Angular** (si prefieres framework completo)

**Librerías esenciales:**
- **Estado**: Redux Toolkit / Zustand / Context API
- **HTTP**: Axios / Fetch API
- **Formularios**: React Hook Form + Zod
- **UI**: Tailwind CSS / Material-UI / Chakra UI
- **Routing**: React Router
- **Autenticación**: JWT en localStorage/sessionStorage
- **Notificaciones**: React Toastify / Sonner

### **Estructura de Carpetas Sugerida**

```
frontend/
├── src/
│   ├── components/          # Componentes reutilizables
│   │   ├── common/         # Botones, inputs, modals
│   │   ├── layout/         # Header, Sidebar, Footer
│   │   └── bot/            # Componentes específicos de bots
│   ├── pages/              # Páginas principales
│   │   ├── LandingPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── BotsPage.tsx
│   │   ├── BotConfigPage.tsx
│   │   ├── ApiKeysPage.tsx
│   │   ├── SubscriptionPage.tsx
│   │   └── AnalyticsPage.tsx
│   ├── services/           # Servicios de API
│   │   ├── api.ts          # Cliente Axios configurado
│   │   ├── auth.service.ts
│   │   ├── bot.service.ts
│   │   ├── subscription.service.ts
│   │   └── apiKey.service.ts
│   ├── store/              # Estado global (Redux/Zustand)
│   │   ├── auth.slice.ts
│   │   ├── bot.slice.ts
│   │   └── subscription.slice.ts
│   ├── hooks/              # Custom hooks
│   ├── utils/              # Utilidades
│   ├── types/              # TypeScript types
│   └── constants/          # Constantes
└── public/
```

---

## 🚀 Flujo Completo del Usuario

### **FASE 1: Landing Page (Público - Sin autenticación)**

#### **Pantalla: Landing Page**

**URL:** `/` o `/home`

**Contenido:**

1. **Hero Section**
   - Título principal: "Crea Bots con IA para tu Negocio"
   - Subtítulo: "Automatiza ventas, atención al cliente, cobranzas y más"
   - CTA principal: "Comenzar Gratis" → Redirige a `/register`
   - CTA secundario: "Ver Demo" → Modal o video
   - Imagen/Video: Demo visual del producto

2. **Sección: Tipos de Bots**
   - Grid con cards de cada tipo de bot:
     - **SALES**: "Aumenta tus ventas con un asistente inteligente"
     - **CUSTOMER_SERVICE**: "Atención 24/7 sin límites"
     - **COLLECTIONS**: "Gestiona cobranzas de forma automática"
     - **APPOINTMENTS**: "Agenda turnos sin esfuerzo"
     - **TECH_SUPPORT**: "Resuelve problemas técnicos al instante"
   - Cada card tiene: Icono, Título, Descripción, "Saber más" → Scroll a detalles

3. **Sección: Planes y Precios**
   - Tabla comparativa de planes:
   
   | Característica | FREE | STARTER | PROFESSIONAL | ENTERPRISE |
   |----------------|------|---------|--------------|------------|
   | Precio | $0/mes | $29/mes | $99/mes | $299/mes |
   | Bots | 1 | 3 | 10 | Ilimitados |
   | Mensajes/mes | 100 | 1,000 | 10,000 | Ilimitados |
   | Integraciones | Básicas | Básicas | Todas | Todas + White-label |
   | Soporte | Básico | Estándar | Prioritario | Dedicado |
   
   - Botón "Comenzar" en cada plan → Redirige a `/register?plan=STARTER`

4. **Sección: Casos de Uso / Testimonios**
   - Ejemplos reales de uso
   - Testimonios de clientes (si hay)

5. **Sección: CTA Final**
   - "¿Listo para empezar?"
   - Botón grande: "Crear Cuenta Gratis" → `/register`

6. **Footer**
   - Links: Sobre nosotros, Contacto, Términos, Privacidad
   - Botones: "Iniciar Sesión" → `/login`, "Registrarse" → `/register`

**Comportamiento:**
- Si el usuario ya está autenticado (tiene JWT), mostrar botón "Ir al Dashboard" → `/dashboard`
- Header con: Logo, "Iniciar Sesión", "Registrarse"

---

### **FASE 2: Registro y Autenticación**

#### **Pantalla: Registro**

**URL:** `/register`

**Formulario:**
```
- Email* (validación: formato email, único)
- Contraseña* (mínimo 8 caracteres, mostrar requisitos)
- Confirmar contraseña* (debe coincidir)
- Nombre completo*
- Empresa (opcional)
- Teléfono (opcional)
- Checkbox: "Acepto términos y condiciones"*
- Botón: "Crear Cuenta"
```

**Flujo:**
1. Usuario completa formulario
2. Click en "Crear Cuenta"
3. Validación frontend (formato, contraseñas coinciden)
4. POST `/api/auth/register` con los datos
5. **Si éxito:**
   - Mostrar mensaje: "Cuenta creada. Revisa tu email para verificar."
   - Opcional: Redirigir a `/login` con mensaje
6. **Si error:**
   - Mostrar error específico (email ya existe, etc.)

**Nota:** El backend automáticamente:
- Crea el usuario con estado `PENDING_VERIFICATION`
- Crea suscripción FREE + TRIAL (14 días)
- Envía email de verificación (cuando se implemente)

---

#### **Pantalla: Login**

**URL:** `/login`

**Formulario:**
```
- Email*
- Contraseña*
- Checkbox: "Recordarme" (opcional)
- Link: "¿Olvidaste tu contraseña?" → `/forgot-password` (futuro)
- Botón: "Iniciar Sesión"
- Link: "¿No tienes cuenta? Regístrate" → `/register`
```

**Flujo:**
1. Usuario ingresa email y contraseña
2. POST `/api/auth/login`
3. **Si éxito:**
   - Guardar JWT en localStorage/sessionStorage
   - Guardar datos del usuario en estado global
   - Redirigir a `/dashboard`
4. **Si error:**
   - Mostrar mensaje: "Credenciales inválidas"

**Protección de rutas:**
- Si el usuario ya está autenticado y va a `/login` o `/register`, redirigir a `/dashboard`

---

#### **Pantalla: Verificación de Email** (Futuro)

**URL:** `/verify?token=xxx`

**Flujo:**
1. Usuario hace click en link del email
2. GET `/api/auth/verify?token=xxx`
3. **Si éxito:**
   - Mostrar: "Email verificado exitosamente"
   - Redirigir a `/login` después de 3 segundos
4. **Si error:**
   - Mostrar: "Token inválido o expirado"
   - Botón: "Reenviar email de verificación"

---

### **FASE 3: Dashboard Post-Login**

#### **Pantalla: Dashboard Principal**

**URL:** `/dashboard`

**Layout:**
- **Sidebar izquierdo** (siempre visible):
  - Logo
  - Menú:
    - 🏠 Dashboard
    - 🤖 Mis Bots
    - 🔑 API Keys
    - 💳 Suscripción
    - 📊 Analytics (futuro)
    - ⚙️ Configuración
    - 🚪 Cerrar Sesión
  - Footer: Plan actual (ej: "Plan: FREE")

- **Header superior**:
  - Breadcrumbs
  - Notificaciones (icono de campana)
  - Avatar del usuario → Dropdown: Perfil, Configuración, Cerrar Sesión

- **Contenido principal**:

**Sección 1: Resumen Rápido**
- Cards con métricas:
  - **Bots activos**: Número de bots activos / Límite del plan
  - **Mensajes este mes**: X / Límite del plan
  - **Suscripción**: Estado actual (TRIAL, ACTIVE, etc.) + Días restantes
  - **Uso de API**: Estadísticas básicas

**Sección 2: Mis Bots (Preview)**
- Lista de últimos 3-5 bots
- Cada card muestra:
  - Nombre del bot
  - Tipo (SALES, CUSTOMER_SERVICE, etc.)
  - Estado (Activo/Inactivo)
  - Botón: "Ver detalles" → `/bots/{botId}`
- Botón: "Ver todos" → `/bots`

**Sección 3: Acciones Rápidas**
- Botones grandes:
  - "➕ Crear Nuevo Bot" → `/bots/new`
  - "🔑 Generar API Key" → `/api-keys/new`
  - "💳 Actualizar Plan" → `/subscription` (si no es ENTERPRISE)

**Sección 4: Actividad Reciente** (Futuro)
- Últimas conversaciones
- Eventos importantes

**Comportamiento:**
- Cargar datos al montar: GET `/api/user/bots`, GET `/api/subscriptions/current`
- Mostrar loading states
- Si no tiene suscripción activa, mostrar banner de advertencia

---

#### **Pantalla: Lista de Bots**

**URL:** `/bots`

**Contenido:**

1. **Header de la página:**
   - Título: "Mis Bots"
   - Botón: "➕ Crear Bot" → `/bots/new`
   - Filtros: Por tipo, por estado (Activo/Inactivo)

2. **Grid/Lista de bots:**
   - Cada card muestra:
     - Nombre del bot
     - Tipo (con badge de color)
     - Estado (toggle Activo/Inactivo)
     - Descripción (si tiene)
     - Fecha de creación
     - Acciones:
       - "⚙️ Configurar" → `/bots/{botId}/config`
       - "👁️ Ver" → `/bots/{botId}`
       - "🗑️ Eliminar" → Modal de confirmación

3. **Validación de límites:**
   - Si alcanzó el límite de bots, deshabilitar "Crear Bot"
   - Mostrar mensaje: "Has alcanzado el límite de bots de tu plan. [Actualizar Plan]"

**API calls:**
- GET `/api/user/bots` → Lista todos los bots del usuario
- PATCH `/api/user/bots/{botId}/active` → Activar/Desactivar
- DELETE `/api/user/bots/{botId}` → Eliminar

---

#### **Pantalla: Crear/Editar Bot**

**URL:** `/bots/new` o `/bots/{botId}/edit`

**Formulario:**

```
- ID del Bot* (solo en creación, no editable después)
  - Input con validación: solo letras, números, guiones
  - Sugerencia: "bot-sales-001"
  
- Nombre del Bot*
  - Input texto
  
- Tipo de Bot*
  - Select/Dropdown con opciones:
    - SALES
    - CUSTOMER_SERVICE
    - COLLECTIONS
    - APPOINTMENTS
    - TECH_SUPPORT
    - GENERAL
  - Mostrar descripción de cada tipo al hover
  
- Descripción
  - Textarea
  
- Estado
  - Toggle: Activo / Inactivo
  - Por defecto: Activo
  
- Configuración Avanzada (Collapsible)
  - System Prompt (textarea)
  - Temperature (slider 0-1)
  - Max Tokens (input numérico)
  - Model (select: gpt-3.5-turbo, gpt-4, etc.)
  - Integraciones (checkboxes o lista)
```

**Validaciones:**
- ID único (validar en backend)
- Nombre requerido
- Tipo requerido

**Botones:**
- "Guardar" → POST `/api/user/bots` o PUT `/api/user/bots/{botId}`
- "Cancelar" → Volver a `/bots`

**Flujo:**
1. Usuario completa formulario
2. Click en "Guardar"
3. Validación frontend
4. Llamada a API
5. **Si éxito:**
   - Mostrar toast: "Bot creado/actualizado exitosamente"
   - Redirigir a `/bots/{botId}`
6. **Si error:**
   - Mostrar errores específicos

---

#### **Pantalla: Detalle de Bot**

**URL:** `/bots/{botId}`

**Contenido:**

1. **Header:**
   - Nombre del bot
   - Badge de tipo y estado
   - Botones: "Editar", "Eliminar", "Activar/Desactivar"

2. **Tabs:**
   - **📋 Información General**
     - Datos básicos del bot
     - Fecha de creación
     - Última actualización
   
   - **⚙️ Configuración**
     - Formulario de configuración (igual que crear/editar)
   
   - **🔑 API Keys**
     - Lista de API keys asociadas a este bot
     - Botón: "Generar nueva API Key para este bot"
     - Ver `/api-keys` para más detalles
   
   - **📊 Analytics** (Futuro)
     - Métricas de uso
     - Gráficos de mensajes procesados
     - Tasa de éxito de intenciones

3. **Sección: Prueba Rápida**
   - Input para enviar mensaje de prueba
   - Mostrar respuesta del bot
   - Útil para testing

**API calls:**
- GET `/api/user/bots/{botId}` → Obtener bot
- PUT `/api/user/bots/{botId}` → Actualizar
- DELETE `/api/user/bots/{botId}` → Eliminar

---

### **FASE 4: Gestión de API Keys**

#### **Pantalla: API Keys**

**URL:** `/api-keys`

**Contenido:**

1. **Header:**
   - Título: "API Keys"
   - Botón: "➕ Crear Nueva API Key"

2. **Lista de API Keys:**
   - Tabla o cards con:
     - Nombre de la key
     - Bot asociado (o "General" si es para todos)
     - Estado (Activa/Inactiva)
     - Último uso (fecha)
     - Fecha de creación
     - Acciones:
       - "👁️ Ver detalles"
       - "🔄 Regenerar" → Modal de confirmación
       - "🗑️ Eliminar" → Modal de confirmación
       - Toggle Activar/Desactivar

3. **Modal: Crear API Key**
   - Formulario:
     - Nombre* (ej: "Key para producción")
     - Bot asociado (select, opcional)
       - Opción: "Todas mis bots" (null)
       - Lista de bots del usuario
   - Al crear:
     - POST `/api/user/api-keys`
     - **MUY IMPORTANTE**: Mostrar la key generada en un modal especial
     - Mensaje: "⚠️ IMPORTANTE: Guarda esta API Key ahora. No podrás verla de nuevo."
     - Mostrar la key en un input readonly (permitir copiar)
     - Botón: "Copiar al portapapeles"
     - Botón: "Ya la guardé" → Cerrar modal

4. **Modal: Regenerar API Key**
   - Advertencia: "Esto invalidará la key anterior. ¿Estás seguro?"
   - POST `/api/user/api-keys/{keyId}/regenerate`
   - Mostrar nueva key (igual que al crear)

**API calls:**
- GET `/api/user/api-keys` → Lista todas
- POST `/api/user/api-keys` → Crear
- DELETE `/api/user/api-keys/{keyId}` → Eliminar
- POST `/api/user/api-keys/{keyId}/regenerate` → Regenerar
- PATCH `/api/user/api-keys/{keyId}/active` → Activar/Desactivar

---

### **FASE 5: Suscripciones**

#### **Pantalla: Suscripción**

**URL:** `/subscription`

**Contenido:**

1. **Sección: Plan Actual**
   - Card mostrando:
     - Plan actual (FREE, STARTER, etc.)
     - Estado (TRIAL, ACTIVE, CANCELLED, etc.)
     - Fecha de inicio
     - Próxima renovación
     - Días restantes (si es TRIAL)
   - Si está en TRIAL: Banner: "Tu trial termina en X días. [Actualizar Plan]"

2. **Sección: Cambiar Plan**
   - Grid con cards de cada plan:
     - Nombre del plan
     - Precio
     - Características (lista)
     - Badge: "Plan Actual" (si aplica)
     - Botones:
       - Si es plan actual: "Plan Actual" (deshabilitado)
       - Si es plan inferior: "Degradar" (con advertencia)
       - Si es plan superior: "Actualizar a [Plan]"
   
   **Flujo de actualización:**
   1. Click en "Actualizar a [Plan]"
   2. Modal de confirmación:
      - Mostrar diferencia de precio
      - Mostrar nuevas características
      - Checkbox: "Entiendo que se me cobrará $X/mes"
   3. POST `/api/subscriptions/upgrade` con el nuevo plan
   4. **Si éxito:**
      - Mostrar: "Plan actualizado exitosamente"
      - Actualizar UI
   5. **Nota:** En producción, aquí se integraría Stripe/Mercado Pago

3. **Sección: Cancelar Suscripción**
   - Botón: "Cancelar Suscripción"
   - Modal de confirmación con advertencia
   - POST `/api/subscriptions/cancel`
   - Mostrar: "Suscripción cancelada. Tendrás acceso hasta [fecha]"

**API calls:**
- GET `/api/subscriptions/current` → Plan actual
- GET `/api/subscriptions/plans` → Lista de planes (opcional, puede ser hardcodeado)
- POST `/api/subscriptions/subscribe` → Suscribirse (si no tiene plan)
- POST `/api/subscriptions/upgrade` → Cambiar plan
- POST `/api/subscriptions/cancel` → Cancelar

---

### **FASE 6: Uso del Bot (Integración Externa)**

#### **Documentación para Desarrolladores**

**URL:** `/docs` o `/api-docs` (puede ser solo Swagger del backend)

**Contenido:**
- Cómo obtener API Key
- Cómo hacer requests a `/api/bot/message`
- Ejemplos de código (cURL, JavaScript, Python)
- Manejo de errores
- Límites y rate limiting

**Ejemplo de request:**
```javascript
fetch('https://api.botplatform.com/api/bot/message', {
  method: 'POST',
  headers: {
    'X-API-Key': 'bp_xxxxxxxxxxxx',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    botId: 'bot-sales-001',
    userId: 'end-user-123',
    message: 'Hola, quiero información sobre productos',
    sessionId: 'session-abc-123'
  })
})
```

---

## 🔌 Integración con Backend

### **Configuración del Cliente HTTP**

**Archivo: `src/services/api.ts`**

```typescript
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar JWT
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar errores
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado o inválido
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

### **Servicios de API**

**Ejemplo: `src/services/auth.service.ts`**

```typescript
import apiClient from './api';

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  company?: string;
  phone?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  userId: number;
  email: string;
  name: string;
  emailVerified: boolean;
}

export const authService = {
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/api/auth/register', data);
    return response.data;
  },
  
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/api/auth/login', data);
    return response.data;
  },
  
  getCurrentUser: async (): Promise<AuthResponse> => {
    const response = await apiClient.get('/api/auth/me');
    return response.data;
  },
};
```

**Ejemplo: `src/services/bot.service.ts`**

```typescript
import apiClient from './api';

export interface Bot {
  id: string;
  name: string;
  type: string;
  description?: string;
  active: boolean;
  userId: number;
  config?: any;
}

export interface CreateBotRequest {
  id: string;
  name: string;
  type: string;
  description?: string;
  active?: boolean;
  config?: any;
}

export const botService = {
  getMyBots: async (): Promise<Bot[]> => {
    const response = await apiClient.get('/api/user/bots');
    return response.data;
  },
  
  getBot: async (botId: string): Promise<Bot> => {
    const response = await apiClient.get(`/api/user/bots/${botId}`);
    return response.data;
  },
  
  createBot: async (data: CreateBotRequest): Promise<Bot> => {
    const response = await apiClient.post('/api/user/bots', data);
    return response.data;
  },
  
  updateBot: async (botId: string, data: Partial<CreateBotRequest>): Promise<Bot> => {
    const response = await apiClient.put(`/api/user/bots/${botId}`, data);
    return response.data;
  },
  
  deleteBot: async (botId: string): Promise<void> => {
    await apiClient.delete(`/api/user/bots/${botId}`);
  },
  
  setBotActive: async (botId: string, active: boolean): Promise<Bot> => {
    const response = await apiClient.patch(`/api/user/bots/${botId}/active`, { active });
    return response.data;
  },
};
```

**Similar para:**
- `subscription.service.ts`
- `apiKey.service.ts`

---

## 🎨 Estados y Validaciones

### **Estados de Autenticación**

```typescript
// Estado global (Redux/Zustand)
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
```

### **Protección de Rutas**

```typescript
// Componente: ProtectedRoute.tsx
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return <LoadingSpinner />;
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  return children;
};

// Uso en routing:
<Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
```

### **Validaciones Frontend**

**Registro:**
- Email: formato válido, no vacío
- Contraseña: mínimo 8 caracteres, al menos una mayúscula, un número
- Confirmar contraseña: debe coincidir
- Nombre: no vacío, mínimo 2 caracteres

**Crear Bot:**
- ID: solo letras, números, guiones, no espacios
- Nombre: no vacío
- Tipo: debe ser uno de los valores válidos

**API Key:**
- Nombre: no vacío

---

## 🎨 Diseño y UX

### **Paleta de Colores Sugerida**

```css
/* Colores principales */
--primary: #6366f1;        /* Indigo */
--primary-dark: #4f46e5;
--secondary: #8b5cf6;      /* Purple */
--success: #10b981;        /* Green */
--warning: #f59e0b;        /* Amber */
--error: #ef4444;          /* Red */

/* Neutros */
--gray-50: #f9fafb;
--gray-100: #f3f4f6;
--gray-900: #111827;
```

### **Componentes Reutilizables Necesarios**

1. **Button**
   - Variantes: primary, secondary, danger, ghost
   - Tamaños: sm, md, lg
   - Estados: loading, disabled

2. **Input**
   - Con label
   - Con error message
   - Tipos: text, email, password, number

3. **Card**
   - Con header, body, footer opcionales
   - Hover effects

4. **Modal**
   - Con overlay
   - Botones de acción
   - Cerrar con ESC o click fuera

5. **Toast/Notification**
   - Tipos: success, error, warning, info
   - Auto-dismiss

6. **Loading Spinner**
   - Para estados de carga

7. **Badge**
   - Para estados, tipos, etc.

8. **Table**
   - Con paginación (si hay muchos items)
   - Con sorting (opcional)

### **Responsive Design**

- **Mobile First**: Diseñar primero para móvil
- **Breakpoints sugeridos:**
  - Mobile: < 640px
  - Tablet: 640px - 1024px
  - Desktop: > 1024px

- **Adaptaciones móviles:**
  - Sidebar → Drawer/Menu hamburguesa
  - Tablas → Cards apiladas
  - Grids → Una columna

---

## 📱 Flujo de Pantallas (User Journey)

### **Usuario Nuevo (Sin cuenta)**

```
Landing Page (/)
  ↓ Click "Comenzar Gratis"
Registro (/register)
  ↓ Submit
Mensaje: "Revisa tu email" (o redirige a login)
  ↓
Login (/login)
  ↓ Submit
Dashboard (/dashboard)
  ↓
Ver suscripción TRIAL
  ↓ Click "Crear Bot"
Crear Bot (/bots/new)
  ↓ Submit
Detalle Bot (/bots/{botId})
  ↓ Click "Generar API Key"
API Keys (/api-keys)
  ↓ Crear key
Modal: "Guarda esta key"
  ↓
Listo para usar
```

### **Usuario Existente (Con cuenta)**

```
Login (/login)
  ↓
Dashboard (/dashboard)
  ↓
Ver bots, crear nuevos, gestionar suscripción, etc.
```

---

## 🔒 Manejo de Errores

### **Errores Comunes y Cómo Mostrarlos**

1. **401 Unauthorized**
   - Token expirado o inválido
   - Acción: Limpiar localStorage, redirigir a `/login`

2. **403 Forbidden**
   - No tiene permiso (ej: intenta acceder a bot de otro usuario)
   - Mostrar: "No tienes permiso para realizar esta acción"

3. **404 Not Found**
   - Recurso no existe
   - Mostrar: "No se encontró el recurso solicitado"

4. **400 Bad Request**
   - Datos inválidos
   - Mostrar errores específicos del formulario

5. **429 Too Many Requests**
   - Rate limiting
   - Mostrar: "Demasiadas solicitudes. Intenta en unos momentos."

6. **500 Internal Server Error**
   - Error del servidor
   - Mostrar: "Error del servidor. Por favor, intenta más tarde."

---

## 📊 Métricas y Analytics (Futuro)

### **Pantalla: Analytics**

**URL:** `/analytics`

**Contenido:**
- Gráficos de mensajes procesados (por día/semana/mes)
- Tasa de éxito de intenciones
- Bots más usados
- Uso de tokens
- Costos estimados

**API calls (cuando se implementen):**
- GET `/api/analytics/usage`
- GET `/api/analytics/bot/{botId}`

---

## 🚀 Checklist de Implementación

### **Fase 1: Setup y Autenticación** ✅ COMPLETADO
- [x] Setup del proyecto (Angular standalone)
- [x] Configurar routing (app.routes.ts)
- [x] Configurar cliente HTTP (ApiService con HttpClient)
- [x] Landing Page (completa con hero, tipos de bots, planes, testimonios)
- [x] Página de Registro (con validaciones)
- [x] Página de Login (con validaciones)
- [x] Protección de rutas (auth.guard, guest.guard)
- [x] Manejo de JWT (guardar access + refresh, usar, limpiar)
- [x] Refresh token automático (AuthInterceptor)

### **Fase 2: Dashboard y Bots** ✅ COMPLETADO
- [x] Layout con Sidebar y Header (MainLayoutComponent)
- [x] Dashboard principal (DashboardPageComponent con métricas)
- [x] Lista de bots (BotsPageComponent)
- [x] Crear/Editar bot (BotFormPageComponent)
- [x] Detalle de bot (BotDetailPageComponent)
- [x] Activar/Desactivar bot (toggle en lista)
- [x] Eliminar bot (con confirmación)

### **Fase 3: API Keys y Suscripciones** ✅ COMPLETADO (Parcial)
- [x] Lista de API Keys (ApiKeysPageComponent)
- [x] Crear API Key (con modal de advertencia)
- [x] Regenerar API Key
- [x] Eliminar API Key
- [x] Página de suscripción (SubscriptionPageComponent)
- [x] Ver plan actual
- [x] Cambiar plan (integración con backend)
- [x] Cancelar suscripción
- [x] Integración con Mercado Pago (botón "Pagar", create-preference, redirección, callback, retry) - COMPLETADO

### **Fase 4: Mejoras y Pulido** ⏳ PENDIENTE
- [ ] Loading states (spinners en componentes)
- [ ] Error handling consistente (servicio centralizado)
- [ ] Validaciones de formularios mejoradas
- [ ] Notificaciones/Toasts (servicio de notificaciones)
- [ ] Responsive design completo (mejoras móviles)
- [ ] Optimizaciones de performance (lazy loading, memoización)

### **Fase 5: Analytics** ⏳ PENDIENTE
- [x] Servicio de Analytics (AnalyticsService)
- [x] Integración básica en Dashboard
- [ ] Página dedicada de Analytics (/analytics)
- [ ] Gráficos de uso (Chart.js o similar)
- [ ] Reportes históricos (mensajes por día/semana/mes)
- [ ] Métricas por bot individual

---

## 📝 Notas Importantes

1. **API Keys**: NUNCA mostrar la key después de crear/regenerar, solo una vez
2. **JWT**: Guardar en localStorage o sessionStorage (sessionStorage es más seguro)
3. **Validaciones**: Siempre validar en frontend Y backend
4. **Loading**: Mostrar spinners durante llamadas a API
5. **Errores**: Mostrar mensajes claros y accionables
6. **Responsive**: Asegurar que funcione bien en móvil
7. **Accesibilidad**: Usar labels, ARIA, navegación por teclado

---

## 🔗 Endpoints del Backend Disponibles

### **Autenticación** ✅ INTEGRADO
- `POST /api/auth/register` - Registro ✅ (RegisterPageComponent)
- `POST /api/auth/login` - Login ✅ (LoginPageComponent)
- `POST /api/auth/refresh` - Refresh token ✅ (AuthInterceptor automático)
- `GET /api/auth/verify-email?token=xxx` - Verificar email ✅ (AuthController)
- `POST /api/auth/resend-verification` - Reenviar verificación ✅ (AuthController)
- `GET /api/auth/me` - Usuario actual ✅ (AuthService)

### **Bots (Usuario)** ✅ INTEGRADO
- `GET /api/user/bots` - Listar bots ✅ (BotsPageComponent)
- `GET /api/user/bots/{botId}` - Obtener bot ✅ (BotDetailPageComponent)
- `POST /api/user/bots` - Crear bot ✅ (BotFormPageComponent)
- `PUT /api/user/bots/{botId}` - Actualizar bot ✅ (BotFormPageComponent)
- `DELETE /api/user/bots/{botId}` - Eliminar bot ✅ (BotsPageComponent)
- `PATCH /api/user/bots/{botId}/active` - Activar/Desactivar ✅ (BotsPageComponent)

### **API Keys** ✅ INTEGRADO
- `GET /api/user/api-keys` - Listar keys ✅ (ApiKeysPageComponent)
- `GET /api/user/api-keys/{keyId}` - Obtener key ✅ (ApiKeysPageComponent)
- `POST /api/user/api-keys` - Crear key ✅ (ApiKeysPageComponent con modal)
- `DELETE /api/user/api-keys/{keyId}` - Eliminar key ✅ (ApiKeysPageComponent)
- `POST /api/user/api-keys/{keyId}/regenerate` - Regenerar key ✅ (ApiKeysPageComponent)
- `PATCH /api/user/api-keys/{keyId}/active` - Activar/Desactivar ✅ (ApiKeysPageComponent)

### **Suscripciones** ✅ INTEGRADO
- `GET /api/subscriptions/plans` - Listar planes ✅ (SubscriptionPageComponent)
- `GET /api/subscriptions/current` - Suscripción actual ✅ (SubscriptionPageComponent)
- `POST /api/subscriptions/subscribe` - Suscribirse ✅ (SubscriptionPageComponent)
- `POST /api/subscriptions/upgrade` - Cambiar plan ✅ (SubscriptionPageComponent)
- `POST /api/subscriptions/cancel` - Cancelar ✅ (SubscriptionPageComponent)

### **Pagos** ✅ INTEGRADO
- `POST /api/payments/create-preference` - Crear preferencia ✅ (SubscriptionPageComponent)
- `GET /api/payments/callback` - Callback después del pago ✅ (notifyPaymentReturn + query params)
- `GET /api/payments/status/{paymentId}` - Consultar estado (opcional)

### **Analytics** ✅ INTEGRADO (Básico)
- `GET /api/analytics/usage` - Uso actual ✅ (DashboardPageComponent)
- `GET /api/analytics/bot/{botId}` - Stats de bot ✅ (AnalyticsService)
- `GET /api/analytics/conversations` - Conversaciones ✅ (AnalyticsService)
- ⏳ Página dedicada de Analytics - PENDIENTE

### **Bot (Público)**
- `POST /api/bot/message` - Procesar mensaje (requiere API Key o JWT) ✅ (Backend implementado)

---

**Este documento debe servir como guía completa para desarrollar el frontend. Actualizar conforme se implementen nuevas funcionalidades.**
