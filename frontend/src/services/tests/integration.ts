import { obtenerEstadoApi } from "../health-api.service";
import { apiBaseUrl } from "../../config/api.config";
import { httpClient } from "../http-client.service";

const MENSAJE_BACKEND =
  "Integración: levantá el backend (pnpm --filter @civitas/backend dev) o configurá CIVITAS_TEST_API_ORIGIN para usar otro servidor de prueba";

/** Falla el suite si la API no responde en la base configurada. */
export async function requiereBackend(): Promise<void> {
  // Las pruebas en Node necesitan un origen; el navegador utiliza su propio proxy.
  httpClient.defaults.baseURL = new URL(
    apiBaseUrl,
    process.env.CIVITAS_TEST_API_ORIGIN || "http://localhost:3000",
  ).href;

  try {
    await obtenerEstadoApi();
  } catch {
    throw new Error(MENSAJE_BACKEND);
  }
}
