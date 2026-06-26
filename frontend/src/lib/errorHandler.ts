import { AxiosError } from "axios";

/**
 * Traduce un error (típicamente de Axios) a un mensaje amigable en español.
 */
export function getFriendlyErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    // Si el backend envía un mensaje específico en su respuesta, intentamos usarlo
    const backendMessage = error.response?.data?.message;
    
    // Validamos si es un mensaje de Spring Boot por defecto que deberíamos sobreescribir
    if (backendMessage && !backendMessage.includes("No value present") && !backendMessage.includes("internal error")) {
      // Retornar mensaje del backend si es medianamente legible
      return backendMessage;
    }

    const status = error.response?.status;
    switch (status) {
      case 400:
        return "Los datos ingresados no son válidos. Por favor, revisa la información y vuelve a intentarlo.";
      case 401:
        return "Tu sesión ha expirado o las credenciales son incorrectas. Por favor, inicia sesión de nuevo.";
      case 403:
        return "No tienes los permisos necesarios para realizar esta acción.";
      case 404:
        return "El elemento que buscas no existe o ha sido eliminado.";
      case 409:
        return "Conflicto: Ya existe un registro con esta información o la acción ya fue realizada.";
      case 500:
        return "Ha ocurrido un error en nuestros servidores. Por favor, inténtalo de nuevo más tarde.";
      default:
        // Si no hay status, podría ser un error de red (CORS, servidor caído, sin internet)
        if (error.code === "ERR_NETWORK") {
          return "No se ha podido conectar con el servidor. Verifica tu conexión a internet o inténtalo más tarde.";
        }
        return `Ocurrió un error inesperado (Código: ${status || 'Desconocido'}).`;
    }
  }

  // Errores nativos de JS u otros
  if (error instanceof Error) {
    return error.message;
  }

  return "Ha ocurrido un error desconocido.";
}
