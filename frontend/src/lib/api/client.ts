// frontend/src/lib/api/client.ts
import axios, { type AxiosError } from "axios";
const baseURL = import.meta.env.VITE_API_URL?.replace(/\/$/, "") ?? "";

if (!baseURL) {
  throw new Error("VITE_API_URL no está definida. Revisá .env");
}

export const apiClient = axios.create({
  baseURL,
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

export function isApiErrorBody(x: unknown): x is ApiErrorBody {
  return (
    typeof x === "object" &&
    x !== null &&
    "success" in x &&
    (x as ApiErrorBody).success === false &&
    "error" in x
  );
}

/** Mensaje legible para el usuario (red + API) */
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const ax = err as AxiosError<ApiErrorBody>;
    if (ax.response?.data && isApiErrorBody(ax.response.data)) {
      return ax.response.data.error.message;
    }
    if (ax.code === "ECONNABORTED") return "La petición tardó demasiado.";
    if (!ax.response) return "No hay conexión con el servidor.";
    return `Error ${ax.response.status}`;
  }
  if (err instanceof Error) return err.message;
  return "Error desconocido";
}

apiClient.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(err),
);