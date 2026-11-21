import { inject } from "vitest";
import { obtenerEstadoApi } from "../health-api.service";
import { apiBaseUrl } from "../../config/api.config";
import { httpClient } from "../http-client.service";

declare module "vitest" {
  interface ProvidedContext {
    civitasApiOrigin?: string;
  }
}

export async function requiereBackend(): Promise<void> {
  const origen = inject("civitasApiOrigin");
  if (!origen) {
    throw new Error("Ejecutá la integración con pnpm --filter @civitas/frontend test:integration.");
  }

  httpClient.defaults.baseURL = new URL(apiBaseUrl, origen).href;
  httpClient.defaults.proxy = false;

  try {
    await obtenerEstadoApi();
  } catch (error) {
    throw new Error("El backend aislado no respondió a la comprobación de salud.", { cause: error });
  }
}
