import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios";
import type { DeleteMessage, HealthStatus } from "../types/api.types";
import type { Profesional, ProfesionalesPaginados, ProfesionalesQuery } from "../types/profesional.types";
import type {
  ActualizarResidenteInput,
  CrearResidenteInput,
  Residente,
  ResidentesList,
} from "../types/residente.types";
import type {
  ActualizarUnidadFuncional,
  DatosUnidadFuncional,
  UnidadFuncional,
  UnidadesPaginadas,
  UnidadesQuery,
} from "../types/unidad-funcional.types";
import { ApiError, type ApiSuccess, getErrorMessage, httpClient, isApiErrorBody } from "./http-client.service";

type OpcionesPeticion = Pick<AxiosRequestConfig, "signal">;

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
  if (typeof response.data === "string") {
    throw new Error("La API devolvió una respuesta que no es JSON válido");
  }
  if (esRespuestaExitosa<T>(response.data)) {
    return response.data.data;
  }
  throw new ApiError(response.status, "INVALID_RESPONSE", "La API devolvió una respuesta inválida");
}

async function solicitar<T>(
  accion: () => Promise<AxiosResponse<unknown>>,
  validar?: (data: T) => boolean,
): Promise<T> {
  try {
    const response = await accion();
    const data = extraerData<T>(response);
    if (validar && !validar(data)) {
      throw new ApiError(response.status, "INVALID_RESPONSE", "La API devolvió una respuesta inválida al guardar la unidad funcional");
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError || axios.isCancel(error)) throw error;
    if (axios.isAxiosError(error) && error.response) {
      const detalle = isApiErrorBody(error.response.data) ? error.response.data.error : undefined;
      throw new ApiError(
        error.response.status,
        detalle?.code || "HTTP_ERROR",
        getErrorMessage(error),
        detalle?.details,
      );
    }
    throw new Error(getErrorMessage(error));
  }
}

function tieneIdValido(unidad: UnidadFuncional): boolean {
  return unidad !== null && typeof unidad === "object" && Number.isSafeInteger(unidad.id) && unidad.id > 0;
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

  public getUnidades(query: UnidadesQuery = {}, opciones: OpcionesPeticion = {}): Promise<UnidadesPaginadas> {
    return solicitar<UnidadesPaginadas>(() =>
      httpClient.get("/unidades", {
        ...opciones,
        params: paramsDesdeQuery(query as Record<string, string | number | undefined>),
      }),
    );
  }

  public getUnidad(id: number, opciones: OpcionesPeticion = {}): Promise<UnidadFuncional> {
    return solicitar<UnidadFuncional>(() => httpClient.get(`/unidades/${id}`, opciones));
  }

  public createUnidad(datos: DatosUnidadFuncional, opciones: OpcionesPeticion = {}): Promise<UnidadFuncional> {
    return solicitar<UnidadFuncional>(
      () => httpClient.post("/unidades", datos, opciones),
      tieneIdValido,
    );
  }

  public replaceUnidad(id: number, datos: DatosUnidadFuncional, opciones: OpcionesPeticion = {}): Promise<UnidadFuncional> {
    return solicitar<UnidadFuncional>(
      () => httpClient.put(`/unidades/${id}`, datos, opciones),
      (unidad) => tieneIdValido(unidad) && unidad.id === id,
    );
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

  public getResidentes(): Promise<ResidentesList> {
    return solicitar<ResidentesList>(() => httpClient.get("/residentes"));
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

export const apiService = new ApiService();
