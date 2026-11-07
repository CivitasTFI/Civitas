import type { UnidadFuncional, UnidadesPaginadas, UnidadesQuery } from "../types/UnidadFuncional.types";

type RespuestaApi<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } };

export class UnidadesApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "UnidadesApiError";
  }
}

export async function listarUnidades(
  query: UnidadesQuery = {},
  options: { signal?: AbortSignal } = {}
): Promise<UnidadesPaginadas> {
  const params = new URLSearchParams();

  for (const [nombre, valor] of Object.entries(query)) {
    if (valor !== undefined) params.set(nombre, String(valor));
  }

  const search = params.toString();
  return consultarUnidades<UnidadesPaginadas>(
    `/unidades${search ? `?${search}` : ""}`,
    "el listado de unidades funcionales",
    options
  );
}

export async function obtenerUnidad(
  id: number,
  options: { signal?: AbortSignal } = {}
): Promise<UnidadFuncional> {
  return consultarUnidades<UnidadFuncional>(
    `/unidades/${id}`,
    "la unidad funcional",
    options
  );
}

async function consultarUnidades<T>(
  ruta: string,
  recurso: string,
  options: { signal?: AbortSignal }
): Promise<T> {
  const base = (
    import.meta.env.VITE_API_URL?.trim() ||
    (import.meta.env.PROD ? "/api" : "http://localhost:3000")
  ).replace(/\/+$/, "");
  const url = `${base}${ruta}`;
  const response = await fetch(url, { method: "GET", signal: options.signal });

  let payload: RespuestaApi<T> | null;
  try {
    payload = await response.json();
  } catch (error) {
    if (response.ok || (error instanceof Error && error.name === "AbortError")) {
      throw error;
    }
    payload = null;
  }

  if (!response.ok) {
    const error = payload?.success === false ? payload.error : undefined;
    throw new UnidadesApiError(
      response.status,
      error?.code || "HTTP_ERROR",
      error?.message || `No se pudo consultar ${recurso}`
    );
  }

  if (payload?.success !== true) {
    throw new UnidadesApiError(
      response.status,
      "INVALID_RESPONSE",
      `La API devolvió una respuesta inválida para ${recurso}`
    );
  }

  return payload.data;
}
