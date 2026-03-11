/**
 * Contrato de error del backend (RFC 7807 / estándar de la plataforma).
 */
export interface ApiError {
  code?: string;
  message?: string;
  path?: string;
  timestamp?: string;
  error?: string;
}

/**
 * Mensajes claros por código de error para el usuario.
 */
const MESSAGES_BY_CODE: Record<string, string> = {
  UNAUTHORIZED: 'Tu sesión expiró o no tenés permiso. Iniciá sesión de nuevo.',
  FORBIDDEN: 'No tenés permiso para esta acción.',
  TOO_MANY_REQUESTS: 'Demasiadas peticiones. Esperá un momento y volvé a intentar.',
  CONFLICT: 'El recurso ya fue modificado por alguien más. Actualizá la página e intentá de nuevo.',
  VALIDATION_ERROR: 'Revisá los datos del formulario.',
  BAD_REQUEST: 'Los datos enviados no son válidos.',
  INTERNAL_ERROR: 'Error del servidor. Intentá más tarde.',
};

/**
 * Extrae un mensaje de error legible desde la respuesta de HttpClient.
 * Usa el código del backend cuando existe para mostrar mensajes claros (429, 403, 409, etc.).
 */
export function getErrorMessage(error: unknown, defaultMessage: string = 'Ha ocurrido un error'): string {
  if (error == null) return defaultMessage;

  const err = error as { error?: ApiError; message?: string };
  const body = err.error;

  if (body && typeof body === 'object') {
    const code = body.code;
    if (code && MESSAGES_BY_CODE[code]) {
      return MESSAGES_BY_CODE[code];
    }
    if (body.message && typeof body.message === 'string') {
      return body.message;
    }
    if (body.error && typeof body.error === 'string') {
      return body.error;
    }
  }

  if (err.message && typeof err.message === 'string') {
    return err.message;
  }

  return defaultMessage;
}

/**
 * Obtiene el mensaje para mostrar al usuario a partir de una HttpErrorResponse.
 * Pensado para el interceptor (403, 429, 409, 5xx).
 */
export function getMessageFromHttpError(error: { status?: number; error?: ApiError; message?: string }): string {
  const body = error.error;
  if (body && typeof body === 'object' && body.code && MESSAGES_BY_CODE[body.code]) {
    return MESSAGES_BY_CODE[body.code];
  }
  if (body?.message) return body.message;
  if (body?.error) return body.error;

  switch (error.status) {
    case 403:
      return MESSAGES_BY_CODE['FORBIDDEN'];
    case 429:
      return MESSAGES_BY_CODE['TOO_MANY_REQUESTS'];
    case 409:
      return MESSAGES_BY_CODE['CONFLICT'];
    case 500:
    case 502:
    case 503:
      return MESSAGES_BY_CODE['INTERNAL_ERROR'];
    default:
      return error.message || 'Ha ocurrido un error';
  }
}
