/**
 * Configuración para build de producción.
 * La URL de la API debe ser la del API Gateway en producción (mismo origen o dominio del backend).
 * Se puede sobrescribir en el servidor inyectando un script antes de la app o usando variables de build.
 */
export const environment = {
  production: true,
  /** URL del API Gateway en producción. Ajustar según despliegue (ej. https://api.tudominio.com). */
  apiUrl: '',
  apiVersionPrefix: '/api/v1',
  /** Auth usa la misma URL que el resto de la API (todo por el gateway). */
  authApiUrl: ''
};
