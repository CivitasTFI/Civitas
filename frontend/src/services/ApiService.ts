import type { AxiosResponse } from "axios";
import type { DeleteMessage, HealthStatus } from "../types/Api.types";
import type { Profesional, ProfesionalesPaginados, ProfesionalesQuery } from "../types/Profesional.type";
import type {
  ActualizarResidenteInput,
  CrearResidenteInput,
  Residente,
  ResidentesList,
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

  public getUnidades(query: UnidadesQuery = {}): Promise<UnidadesPaginadas> {
    return solicitar<UnidadesPaginadas>(() =>
      httpClient.get("/unidades", { params: paramsDesdeQuery(query as Record<string, string | number | undefined>) }),
    );
  }

  public getUnidad(id: number): Promise<UnidadFuncional> {
    return solicitar<UnidadFuncional>(() => httpClient.get(`/unidades/${id}`));
  }

  public createUnidad(datos: DatosUnidadFuncional): Promise<UnidadFuncional> {
    return solicitar<UnidadFuncional>(() => httpClient.post("/unidades", datos));
  }

  public replaceUnidad(id: number, datos: DatosUnidadFuncional): Promise<UnidadFuncional> {
    return solicitar<UnidadFuncional>(() => httpClient.put(`/unidades/${id}`, datos));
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
