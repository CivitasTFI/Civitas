import type {
  ActualizarUnidadFuncional,
  DatosUnidadFuncional,
  UnidadFuncional,
  UnidadesPaginadas,
  UnidadesQuery,
} from "../types/unidad-funcional.types";
import { httpClient, type OpcionesPeticion, solicitar } from "./http-client.service";

function tieneIdValido(unidad: UnidadFuncional): boolean {
  return unidad !== null && typeof unidad === "object" && Number.isSafeInteger(unidad.id) && unidad.id > 0;
}

export function listarUnidades(
  query: UnidadesQuery = {},
  opciones: OpcionesPeticion = {},
): Promise<UnidadesPaginadas> {
  return solicitar<UnidadesPaginadas>(() => httpClient.get("/unidades", { ...opciones, params: query }));
}

export function obtenerUnidad(id: number, opciones: OpcionesPeticion = {}): Promise<UnidadFuncional> {
  return solicitar<UnidadFuncional>(() => httpClient.get(`/unidades/${id}`, opciones));
}

export function crearUnidad(
  datos: DatosUnidadFuncional,
  opciones: OpcionesPeticion = {},
): Promise<UnidadFuncional> {
  return solicitar<UnidadFuncional>(() => httpClient.post("/unidades", datos, opciones), tieneIdValido);
}

export function reemplazarUnidad(
  id: number,
  datos: DatosUnidadFuncional,
  opciones: OpcionesPeticion = {},
): Promise<UnidadFuncional> {
  return solicitar<UnidadFuncional>(
    () => httpClient.put(`/unidades/${id}`, datos, opciones),
    (unidad) => tieneIdValido(unidad) && unidad.id === id,
  );
}

export function actualizarUnidad(
  id: number,
  cambios: ActualizarUnidadFuncional,
  opciones: OpcionesPeticion = {},
): Promise<UnidadFuncional> {
  return solicitar<UnidadFuncional>(() => httpClient.patch(`/unidades/${id}`, cambios, opciones));
}

export function eliminarUnidad(id: number, opciones: OpcionesPeticion = {}): Promise<UnidadFuncional> {
  return solicitar<UnidadFuncional>(() => httpClient.delete(`/unidades/${id}`, opciones));
}
