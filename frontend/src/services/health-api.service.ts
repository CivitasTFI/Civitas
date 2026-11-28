import type { HealthStatus } from "../types/api.types";
import { httpClient, type OpcionesPeticion, solicitar } from "./http-client.service";

export function obtenerEstadoApi(opciones: OpcionesPeticion = {}): Promise<HealthStatus> {
  return solicitar<HealthStatus>(() => httpClient.get("/health", opciones));
}
