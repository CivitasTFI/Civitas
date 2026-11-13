import { apiService } from "../apiService";

const MENSAJE_BACKEND =
  "Integración: levantá el backend (pnpm --filter @civitas/backend dev) y asegurate de que Api.config apunte a http://localhost:3000/api";

/** Falla el suite si la API no responde en la base configurada. */
export async function requiereBackend(): Promise<void> {
  try {
    await apiService.healthCheck();
  } catch {
    throw new Error(MENSAJE_BACKEND);
  }
}
