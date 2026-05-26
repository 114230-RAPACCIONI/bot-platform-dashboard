/**
 * Defaults para build de PRODUCCION.
 *
 * IMPORTANTE: estos valores NO son la fuente de verdad en runtime.
 * El archivo /assets/config.json (cargado por RuntimeConfigService via APP_INITIALIZER)
 * sobreescribe estos defaults. Eso permite deployar el MISMO bundle en staging y prod
 * cambiando solo config.json (o via env vars del contenedor que reescriben config.json).
 *
 * Cuando el frontend se sirve desde el mismo origen que el gateway (ej. https://app.tudominio.com
 * proxyando /api/* a internal), apiBaseUrl="" (relativo) es lo correcto.
 * Si frontend y backend estan en dominios distintos, config.json debe apuntar a la URL absoluta.
 */
export const environment = {
  production: true,
  /** URL del API Gateway. "" = mismo origen (recomendado en prod con proxy nginx). */
  apiUrl: '',
  apiVersionPrefix: '/api/v1',
  /** URL para auth. Mismo gateway. */
  authApiUrl: ''
};
