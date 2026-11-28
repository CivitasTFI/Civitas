import type { DeleteMessage } from "../types/api.types";
import type {
  ActualizarResidenteInput,
  CrearResidenteInput,
  Residente,
  ResidentesPaginados,
  ResidentesQuery,
} from "../types/residente.types";
import { httpClient, type OpcionesPeticion, solicitar } from "./http-client.service";

export function listarResidentes(
  query: ResidentesQuery = {},
  opciones: OpcionesPeticion = {},
): Promise<ResidentesPaginados> {
  return solicitar<ResidentesPaginados>(
    () => httpClient.get("/residentes", { ...opciones, params: query }),
  );
}

export function obtenerResidente(id: number, opciones: OpcionesPeticion = {}): Promise<Residente> {
  return solicitar<Residente>(() => httpClient.get(`/residentes/${id}`, opciones));
}

export function crearResidente(
  datos: CrearResidenteInput,
  opciones: OpcionesPeticion = {},
): Promise<Residente> {
  return solicitar<Residente>(() => httpClient.post("/residentes", datos, opciones));
}

export function actualizarResidente(
  id: number,
  cambios: ActualizarResidenteInput,
  opciones: OpcionesPeticion = {},
): Promise<Residente> {
  return solicitar<Residente>(() => httpClient.put(`/residentes/${id}`, cambios, opciones));
}

export function eliminarResidente(id: number, opciones: OpcionesPeticion = {}): Promise<DeleteMessage> {
  return solicitar<DeleteMessage>(() => httpClient.delete(`/residentes/${id}`, opciones));
}
