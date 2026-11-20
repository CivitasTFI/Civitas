import type {
  ActualizarUnidadFuncional,
  DatosUnidadFuncional,
  UnidadFuncional,
  UnidadesPaginadas,
  UnidadesQuery,
} from "../types/unidad-funcional.types";
import { httpClient, type OpcionesPeticion, solicitar } from "./http-client.service";

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function esEnteroSeguro(valor: unknown, minimo: number): valor is number {
  return typeof valor === "number" && Number.isSafeInteger(valor) && valor >= minimo;
}

function esUnidadFuncional(valor: unknown): valor is UnidadFuncional {
  return (
    esObjeto(valor) &&
    esEnteroSeguro(valor.id, 1) &&
    typeof valor.piso_dpto === "string" &&
    valor.piso_dpto.trim().length > 0 &&
    valor.piso_dpto.length <= 20 &&
    esEnteroSeguro(valor.consorcio_id, 1)
  );
}

function validarUnidadPorId(id: number) {
  return (valor: unknown) => esUnidadFuncional(valor) && valor.id === id;
}

function esListadoUnidades(valor: unknown): valor is UnidadesPaginadas {
  if (!esObjeto(valor) || !Array.isArray(valor.data) || !esObjeto(valor.meta)) {
    return false;
  }

  const { data, meta: { page, limit, total, totalPages } } = valor;
  if (
    !esEnteroSeguro(page, 1) ||
    !esEnteroSeguro(limit, 1) ||
    !esEnteroSeguro(total, 0) ||
    !esEnteroSeguro(totalPages, 0) ||
    totalPages !== Math.ceil(total / limit)
  ) {
    return false;
  }

  const registrosEsperados = page > totalPages ? 0 : Math.min(limit, total - (page - 1) * limit);
  return data.length === registrosEsperados && data.every(esUnidadFuncional);
}

export function listarUnidades(
  query: UnidadesQuery = {},
  opciones: OpcionesPeticion = {},
): Promise<UnidadesPaginadas> {
  return solicitar<UnidadesPaginadas>(
    () => httpClient.get("/unidades", { ...opciones, params: query }),
    esListadoUnidades,
  );
}

export function obtenerUnidad(id: number, opciones: OpcionesPeticion = {}): Promise<UnidadFuncional> {
  return solicitar<UnidadFuncional>(
    () => httpClient.get(`/unidades/${id}`, opciones),
    validarUnidadPorId(id),
  );
}

export function crearUnidad(
  datos: DatosUnidadFuncional,
  opciones: OpcionesPeticion = {},
): Promise<UnidadFuncional> {
  return solicitar<UnidadFuncional>(() => httpClient.post("/unidades", datos, opciones), esUnidadFuncional);
}

export function reemplazarUnidad(
  id: number,
  datos: DatosUnidadFuncional,
  opciones: OpcionesPeticion = {},
): Promise<UnidadFuncional> {
  return solicitar<UnidadFuncional>(
    () => httpClient.put(`/unidades/${id}`, datos, opciones),
    validarUnidadPorId(id),
  );
}

export function actualizarUnidad(
  id: number,
  cambios: ActualizarUnidadFuncional,
  opciones: OpcionesPeticion = {},
): Promise<UnidadFuncional> {
  return solicitar<UnidadFuncional>(
    () => httpClient.patch(`/unidades/${id}`, cambios, opciones),
    validarUnidadPorId(id),
  );
}

export function eliminarUnidad(id: number, opciones: OpcionesPeticion = {}): Promise<UnidadFuncional> {
  return solicitar<UnidadFuncional>(
    () => httpClient.delete(`/unidades/${id}`, opciones),
    validarUnidadPorId(id),
  );
}
