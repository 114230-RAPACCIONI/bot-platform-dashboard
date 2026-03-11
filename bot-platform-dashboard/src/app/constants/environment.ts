export const environment = {
  production: false,
  /**
   * URL única del backend. Con microservicios (plataforma-de-bots) debe ser el API Gateway (8080).
   * Todas las rutas pasan por esta URL con prefijo versionado /api/v1/.
   */
  apiUrl: 'http://localhost:8080',
  /**
   * Prefijo versionado. El gateway solo enruta /api/v1/*; rutas /api/internal/* no llevan versión.
   */
  apiVersionPrefix: '/api/v1',
  /**
   * URL para auth (login, register, me, refresh). Por defecto igual que apiUrl (gateway).
   */
  authApiUrl: 'http://localhost:8080'
};
