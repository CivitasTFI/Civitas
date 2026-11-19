import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios";
import { apiBaseUrl } from "../config/api.config";

export const httpClient = axios.create({
  baseURL: apiBaseUrl,
  headers: { "Content-Type": "application/json" },
  timeout: 15_000,
});

export type OpcionesPeticion = Pick<AxiosRequestConfig, "signal">;

/** Respuesta estándar del backend (successResponse) */
export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiErrorBody {
  success: false;
  error: { code: string; message: string; details?: unknown };
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function isApiErrorBody(x: unknown): x is ApiErrorBody {
  if (
    typeof x !== "object" ||
    x === null ||
    !("success" in x) ||
    x.success !== false ||
    !("error" in x)
  ) {
    return false;
  }

  const error = x.error;
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string" &&
    "message" in error &&
    typeof error.message === "string"
  );
}

/** Mensaje legible para el usuario (red + API) */
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError<unknown>(err)) {
    if (isApiErrorBody(err.response?.data)) {
      return err.response.data.error.message;
    }
    if (err.code === "ECONNABORTED") return "La petición tardó demasiado.";
    if (!err.response) return "No hay conexión con el servidor.";
    return `Error ${err.response.status}`;
  }
  if (err instanceof Error) return err.message;
  return "Error desconocido";
}

function extraerData<T>(response: AxiosResponse<unknown>): T {
  if (typeof response.data === "string") {
    throw new Error("La API devolvió una respuesta que no es JSON válido");
  }

  const body = response.data;
  if (
    typeof body === "object" && body !== null &&
    "success" in body && body.success === true && "data" in body
  ) {
    return (body as ApiSuccess<T>).data;
  }

  throw new ApiError(response.status, "INVALID_RESPONSE", "La API devolvió una respuesta inválida");
}

export async function solicitar<T>(
  accion: () => Promise<AxiosResponse<unknown>>,
  validar?: (data: T) => boolean,
): Promise<T> {
  try {
    const response = await accion();
    const data = extraerData<T>(response);
    if (validar && !validar(data)) {
      throw new ApiError(response.status, "INVALID_RESPONSE", "La API devolvió una respuesta inválida");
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

httpClient.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(err),
);
