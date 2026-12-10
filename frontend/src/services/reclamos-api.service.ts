import {
  estadosReclamo,
  tiposReclamo,
  type ActualizarReclamo,
  type DatosReclamo,
  type Reclamo,
  type ReclamosPaginados,
  type ReclamosQuery,
} from "../types/reclamo.types";
import { httpClient, type OpcionesPeticion, solicitar } from "./http-client.service";

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function esEnteroSeguro(valor: unknown, minimo: number): valor is number {
  return typeof valor === "number" && Number.isSafeInteger(valor) && valor >= minimo;
}

function esReclamo(valor: unknown): valor is Reclamo {
  return (
    esObjeto(valor) &&
    esEnteroSeguro(valor.id, 1) &&
    typeof valor.titulo === "string" && valor.titulo.trim().length > 0 &&
    typeof valor.descripcion === "string" && valor.descripcion.trim().length > 0 &&
    estadosReclamo.some((estado) => estado === valor.estado) &&
    tiposReclamo.some((tipo) => tipo === valor.tipo_reclamo) &&
    esEnteroSeguro(valor.consorcio_id, 1) &&
    (valor.unidad_funcional_id == null || esEnteroSeguro(valor.unidad_funcional_id, 1)) &&
    (valor.presupuesto_id == null || esEnteroSeguro(valor.presupuesto_id, 1)) &&
    typeof valor.fecha_creacion === "string" && Number.isFinite(Date.parse(valor.fecha_creacion))
  );
}

function validarReclamoPorId(id: number) {
  return (valor: unknown) => esReclamo(valor) && valor.id === id;
}

function esListadoReclamos(valor: unknown): valor is ReclamosPaginados {
  if (!esObjeto(valor) || !Array.isArray(valor.data) || !esObjeto(valor.meta)) {
    return false;
  }

  const { data, meta: { page, limit, total, totalPages } } = valor;
  if (
    !esEnteroSeguro(page, 1) || !esEnteroSeguro(limit, 1) ||
    !esEnteroSeguro(total, 0) || !esEnteroSeguro(totalPages, 0) ||
    totalPages !== Math.ceil(total / limit)
  ) {
    return false;
  }

  const registrosEsperados = page > totalPages ? 0 : Math.min(limit, total - (page - 1) * limit);
  return data.length === registrosEsperados && data.every(esReclamo);
}

export function listarReclamos(
  query: ReclamosQuery = {},
  opciones: OpcionesPeticion = {},
): Promise<ReclamosPaginados> {
  return solicitar<ReclamosPaginados>(
    () => httpClient.get("/reclamos", { ...opciones, params: query }),
    esListadoReclamos,
  );
}

export function obtenerReclamo(id: number, opciones: OpcionesPeticion = {}): Promise<Reclamo> {
  return solicitar<Reclamo>(
    () => httpClient.get(`/reclamos/${id}`, opciones),
    validarReclamoPorId(id),
  );
}

export function crearReclamo(datos: DatosReclamo, opciones: OpcionesPeticion = {}): Promise<Reclamo> {
  return solicitar<Reclamo>(() => httpClient.post("/reclamos", datos, opciones), esReclamo);
}

export function actualizarReclamo(
  id: number,
  cambios: ActualizarReclamo,
  opciones: OpcionesPeticion = {},
): Promise<Reclamo> {
  return solicitar<Reclamo>(
    () => httpClient.patch(`/reclamos/${id}`, cambios, opciones),
    validarReclamoPorId(id),
  );
}

export function eliminarReclamo(id: number, opciones: OpcionesPeticion = {},): Promise<Reclamo> {
  return solicitar<Reclamo>(
    () => httpClient.delete(`/reclamos/${id}`, opciones),
    validarReclamoPorId(id),
  );
}
