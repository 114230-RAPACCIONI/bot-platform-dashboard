export const environment = {
  production: false,
  /**
   * URL única del backend. Con microservicios (plataforma-de-bots) debe ser el API Gateway (8080).
   * Todas las rutas (/api/auth/*, /api/subscriptions/*, etc.) pasan por esta URL.
   */
  apiUrl: 'http://localhost:8080',
  /**
   * URL para auth (login, register, me, refresh). Por defecto igual que apiUrl (gateway).
   * Solo cambiar a http://localhost:8081 si se prueba identity-service directo sin gateway.
   */
  authApiUrl: 'http://localhost:8080'
};
