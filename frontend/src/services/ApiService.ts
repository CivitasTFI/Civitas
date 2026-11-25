import type { AxiosResponse } from "axios";
import type { DeleteMessage, HealthStatus } from "../types/Api.types";
import type { Profesional, ProfesionalesPaginados, ProfesionalesQuery } from "../types/Profesional.type";
import type {
  ActualizarResidenteInput,
  CrearResidenteInput,
  Residente,
  ResidentesPaginados,
  ResidentesQuery,
} from "../types/Residente.types";
import type {
  ActualizarUnidadFuncional,
  DatosUnidadFuncional,
  UnidadFuncional,
  UnidadesPaginadas,
  UnidadesQuery,
} from "../types/UnidadFuncional.types";
import { type ApiSuccess, getErrorMessage, httpClient } from "./HttpClient.service";

function esRespuestaExitosa<T>(body: unknown): body is ApiSuccess<T> {
  return (
    typeof body === "object" &&
    body !== null &&
    "success" in body &&
    body.success === true &&
    "data" in body
  );
}

function extraerData<T>(response: AxiosResponse<unknown>): T {
  if (esRespuestaExitosa<T>(response.data)) {
    return response.data.data;
  }
  throw new Error("La API devolvió una respuesta inválida");
}

async function solicitar<T>(accion: () => Promise<AxiosResponse<unknown>>): Promise<T> {
  try {
    const response = await accion();
    return extraerData<T>(response);
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

function paramsDesdeQuery(query: Record<string, string | number | undefined>): Record<string, string | number> {
  const params: Record<string, string | number> = {};
  for (const [clave, valor] of Object.entries(query)) {
    if (valor !== undefined) params[clave] = valor;
  }
  return params;
}

export class ApiService {
  public healthCheck(): Promise<HealthStatus> {
    return solicitar<HealthStatus>(() => httpClient.get("/health"));
  }

  public getUnidades(query: UnidadesQuery = {}, options?: { signal?: AbortSignal }): Promise<UnidadesPaginadas> {
    return listarUnidades(query, options);
  }

  public getUnidad(id: number, options?: { signal?: AbortSignal }): Promise<UnidadFuncional> {
    return obtenerUnidad(id, options);
  }

  public createUnidad(datos: DatosUnidadFuncional): Promise<UnidadFuncional> {
    return crearUnidad(datos);
  }

  public replaceUnidad(id: number, datos: DatosUnidadFuncional): Promise<UnidadFuncional> {
    return reemplazarUnidad(id, datos);
  }

  public patchUnidad(id: number, datos: ActualizarUnidadFuncional): Promise<UnidadFuncional> {
    return solicitar<UnidadFuncional>(() => httpClient.patch(`/unidades/${id}`, datos));
  }

  public deleteUnidad(id: number): Promise<UnidadFuncional> {
    return solicitar<UnidadFuncional>(() => httpClient.delete(`/unidades/${id}`));
  }

  public getProfesionales(query: ProfesionalesQuery = {}): Promise<ProfesionalesPaginados> {
    return solicitar<ProfesionalesPaginados>(() =>
      httpClient.get("/profesionales", { params: paramsDesdeQuery(query as Record<string, string | number | undefined>) }),
    );
  }

  public getProfesional(id: number): Promise<Profesional> {
    return solicitar<Profesional>(() => httpClient.get(`/profesionales/${id}`));
  }

  public getResidentes(query: ResidentesQuery = {}): Promise<ResidentesPaginados> {
    return solicitar<ResidentesPaginados>(() =>
      httpClient.get("/residentes", {
        params: paramsDesdeQuery(query as Record<string, string | number | undefined>),
      }),
    );
  }

  public getResidente(id: number): Promise<Residente> {
    return solicitar<Residente>(() => httpClient.get(`/residentes/${id}`));
  }

  public createResidente(datos: CrearResidenteInput): Promise<Residente> {
    return solicitar<Residente>(() => httpClient.post("/residentes", datos));
  }

  public updateResidente(id: number, datos: ActualizarResidenteInput): Promise<Residente> {
    return solicitar<Residente>(() => httpClient.put(`/residentes/${id}`, datos));
  }

  public deleteResidente(id: number): Promise<DeleteMessage> {
    return solicitar<DeleteMessage>(() => httpClient.delete(`/residentes/${id}`));
  }
}

export class UnidadesApiError extends Error {
  status?: number;
  details?: unknown;

  constructor(message: string, status?: number, details?: unknown) {
    super(message);
    this.name = "UnidadesApiError";
    this.status = status;
    this.details = details;
  }
}

function esUnidadValida(valor: unknown): valor is UnidadFuncional {
  if (typeof valor !== "object" || valor === null) return false;
  const u = valor as Record<string, unknown>;
  return (
    typeof u.id === "number" &&
    Number.isSafeInteger(u.id) &&
    u.id > 0 &&
    typeof u.piso_dpto === "string" &&
    u.piso_dpto.trim().length > 0 &&
    typeof u.consorcio_id === "number" &&
    Number.isSafeInteger(u.consorcio_id) &&
    u.consorcio_id > 0
  );
}

function esListadoValido(valor: unknown): valor is UnidadesPaginadas {
  if (typeof valor !== "object" || valor === null) return false;
  const v = valor as Record<string, unknown>;
  if (!Array.isArray(v.data) || !v.data.every(esUnidadValida)) return false;
  if (typeof v.meta !== "object" || v.meta === null) return false;
  const m = v.meta as Record<string, unknown>;
  return (
    typeof m.page === "number" &&
    typeof m.limit === "number" &&
    typeof m.total === "number" &&
    typeof m.totalPages === "number"
  );
}

function resolverUrlUnidades(ruta: string): string {
  if (typeof window !== "undefined" && window.location?.origin?.startsWith("http")) {
    return ruta;
  }
  const base = (httpClient.defaults.baseURL ?? "http://localhost:3000/api").replace(/\/api\/?$/, "");
  return `${base}${ruta}`;
}

async function fetchUnidades<T>(
  url: string,
  init: RequestInit,
  validar: (data: unknown) => data is T,
): Promise<T> {
  const response = await fetch(resolverUrlUnidades(url), init);
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new UnidadesApiError("No se pudo guardar la unidad funcional.", response.status);
  }

  if (!response.ok) {
    const err =
      typeof body === "object" && body !== null && "error" in body
        ? (body as { error?: { message?: string; details?: Array<{ message?: string }> } }).error
        : undefined;
    const baseMsg = err?.message || `Error HTTP ${response.status}`;
    const detalles = Array.isArray(err?.details)
      ? err.details.map((d) => d?.message).filter(Boolean).join(". ")
      : "";
    const mensaje = detalles ? `${baseMsg}: ${detalles}` : baseMsg;
    throw new UnidadesApiError(mensaje, response.status, err?.details);
  }

  if (!esRespuestaExitosa<unknown>(body) || !validar(body.data)) {
    throw new UnidadesApiError("Respuesta inválida del servidor", response.status);
  }

  return body.data;
}

export function listarUnidades(
  query: UnidadesQuery = {},
  options?: { signal?: AbortSignal },
): Promise<UnidadesPaginadas> {
  const params = new URLSearchParams();
  for (const [clave, valor] of Object.entries(query)) {
    if (valor !== undefined) params.set(clave, String(valor));
  }
  const qs = params.toString();
  const url = qs ? `/api/unidades?${qs}` : "/api/unidades";
  return fetchUnidades(url, { method: "GET", signal: options?.signal }, esListadoValido);
}

export function obtenerUnidad(
  id: number,
  options?: { signal?: AbortSignal },
): Promise<UnidadFuncional> {
  return fetchUnidades(`/api/unidades/${id}`, { method: "GET", signal: options?.signal }, esUnidadValida);
}

export function crearUnidad(datos: DatosUnidadFuncional): Promise<UnidadFuncional> {
  return fetchUnidades(
    "/api/unidades",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    },
    esUnidadValida,
  );
}

export function reemplazarUnidad(id: number, datos: DatosUnidadFuncional): Promise<UnidadFuncional> {
  return fetchUnidades(
    `/api/unidades/${id}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    },
    (data): data is UnidadFuncional => esUnidadValida(data) && data.id === id,
  );
}

export const apiService = new ApiService();
