/**
 * Extrae un mensaje de error legible desde la respuesta de error de HttpClient.
 * Prioridad: error.error.message (backend) > error.message > mensaje por defecto.
 */
export function getErrorMessage(error: unknown, defaultMessage: string = 'Ha ocurrido un error'): string {
  if (error == null) return defaultMessage;
  const err = error as { error?: { message?: string }; message?: string };
  if (err.error?.message && typeof err.error.message === 'string') {
    return err.error.message;
  }
  if (err.message && typeof err.message === 'string') {
    return err.message;
  }
  return defaultMessage;
}
