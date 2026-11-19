import axios from "axios";
import { apiBaseUrl } from "../config/api.config";

export const httpClient = axios.create({
  baseURL: apiBaseUrl,
  headers: { "Content-Type": "application/json" },
  timeout: 15_000,
});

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

httpClient.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(err),
);
