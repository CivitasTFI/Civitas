import type {
  ActualizarConsorcioInput,
  Consorcio,
  ConsorciosPaginados,
  ConsorciosQuery,
  DatosConsorcio,
} from "../types/consorcio.types";
import { httpClient, type OpcionesPeticion, solicitar } from "./http-client.service";

function tieneIdValido(consorcio: Consorcio): boolean {
  return consorcio !== null && typeof consorcio === "object" && Number.isSafeInteger(consorcio.id) && consorcio.id > 0;
}

export function listarConsorcios(
  query: ConsorciosQuery = {},
  opciones: OpcionesPeticion = {},
): Promise<ConsorciosPaginados> {
  return solicitar<ConsorciosPaginados>(() => httpClient.get("/consorcios", { ...opciones, params: query }));
}

export function obtenerConsorcio(id: number, opciones: OpcionesPeticion = {}): Promise<Consorcio> {
  return solicitar<Consorcio>(() => httpClient.get(`/consorcios/${id}`, opciones));
}

export function crearConsorcio(datos: DatosConsorcio, opciones: OpcionesPeticion = {}): Promise<Consorcio> {
  return solicitar<Consorcio>(() => httpClient.post("/consorcios", datos, opciones), tieneIdValido);
}

export function reemplazarConsorcio(
  id: number,
  datos: DatosConsorcio,
  opciones: OpcionesPeticion = {},
): Promise<Consorcio> {
  return solicitar<Consorcio>(
    () => httpClient.put(`/consorcios/${id}`, datos, opciones),
    (consorcio) => tieneIdValido(consorcio) && consorcio.id === id,
  );
}

export function actualizarConsorcio(
  id: number,
  cambios: ActualizarConsorcioInput,
  opciones: OpcionesPeticion = {},
): Promise<Consorcio> {
  return solicitar<Consorcio>(
    () => httpClient.patch(`/consorcios/${id}`, cambios, opciones),
    (consorcio) => tieneIdValido(consorcio) && consorcio.id === id,
  );
}

export function eliminarConsorcio(id: number, opciones: OpcionesPeticion = {}): Promise<{ mensaje: string }> {
  return solicitar<{ mensaje: string }>(() => httpClient.delete(`/consorcios/${id}`, opciones));
}
