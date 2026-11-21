import type { Reclamo, ReclamosPaginados, ReclamosQuery } from "../types/reclamo.types";
import { httpClient, type OpcionesPeticion, solicitar } from "./http-client.service";

export function listarReclamos(
  query: ReclamosQuery = {},
  opciones: OpcionesPeticion = {},
): Promise<ReclamosPaginados> {
  return solicitar<ReclamosPaginados>(() => httpClient.get("/reclamos", { ...opciones, params: query }));
}

export function obtenerReclamo(id: number, opciones: OpcionesPeticion = {}): Promise<Reclamo> {
  return solicitar<Reclamo>(() => httpClient.get(`/reclamos/${id}`, opciones));
}
