import type { Reclamo, ReclamosPaginados, ReclamosQuery, DatosReclamo, ActualizarReclamo } from "../types/reclamo.types";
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

export function crearReclamo(datos: DatosReclamo, opciones: OpcionesPeticion = {},): Promise<Reclamo>{
  return solicitar<Reclamo>(() => httpClient.post("/reclamos", datos, opciones),);
}

export function actualizarReclamo(id:number, cambios: ActualizarReclamo, opciones: OpcionesPeticion = {}): Promise<Reclamo>{
  return solicitar<Reclamo>(() => httpClient.patch(`/reclamos/${id}`, cambios, opciones),);
}

export function reemplazarReclamo(id: number, datos: DatosReclamo, opciones: OpcionesPeticion = {},): Promise<Reclamo> {
  return solicitar<Reclamo>(() =>
    httpClient.put(`/reclamos/${id}`, datos, opciones)
  );
}

export function eliminarReclamo(id: number, opciones: OpcionesPeticion = {},): Promise<Reclamo> {
  return solicitar<Reclamo>(() =>
    httpClient.delete(`/reclamos/${id}`, opciones)
  );
}