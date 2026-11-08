import type { DatosUnidadFuncional, UnidadFuncional, UnidadesPaginadas, UnidadesQuery } from "../types/UnidadFuncional.types";

type RespuestaApi<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string; details?: unknown } };

export class UnidadesApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown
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

export async function crearUnidad(
  datos: DatosUnidadFuncional,
  options: { signal?: AbortSignal } = {}
): Promise<UnidadFuncional> {
  const response = await fetch(construirUrlApi("/unidades"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ piso_dpto: datos.piso_dpto, consorcio_id: datos.consorcio_id }),
    signal: options.signal,
  });

  const payload = await leerRespuestaApi<UnidadFuncional>(response);

  if (!response.ok) {
    const error = payload?.success === false ? payload.error : undefined;
    throw new UnidadesApiError(
      response.status,
      error?.code || "HTTP_ERROR",
      error?.message || "No se pudo crear la unidad funcional",
      error?.details,
    );
  }

  if (
    payload?.success !== true ||
    !payload.data ||
    !Number.isSafeInteger(payload.data.id) ||
    payload.data.id <= 0
  ) {
    throw new UnidadesApiError(
      response.status,
      "INVALID_RESPONSE",
      "La API devolvió una respuesta inválida al crear la unidad funcional",
    );
  }

  return payload.data;
}

export async function reemplazarUnidad(
  id: number,
  datos: DatosUnidadFuncional,
  options: { signal?: AbortSignal } = {}
): Promise<UnidadFuncional> {
  const response = await fetch(construirUrlApi(`/unidades/${id}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ piso_dpto: datos.piso_dpto, consorcio_id: datos.consorcio_id }),
    signal: options.signal,
  });

  const payload = await leerRespuestaApi<UnidadFuncional>(response);

  if (!response.ok) {
    const error = payload?.success === false ? payload.error : undefined;
    throw new UnidadesApiError(
      response.status,
      error?.code || "HTTP_ERROR",
      error?.message || "No se pudo actualizar la unidad funcional",
      error?.details,
    );
  }

  if (
    payload?.success !== true ||
    !payload.data ||
    !Number.isSafeInteger(payload.data.id) ||
    payload.data.id <= 0 ||
    payload.data.id !== id
  ) {
    throw new UnidadesApiError(
      response.status,
      "INVALID_RESPONSE",
      "La API devolvió una respuesta inválida al actualizar la unidad funcional",
    );
  }

  return payload.data;
}

async function consultarUnidades<T>(
  ruta: string,
  recurso: string,
  options: { signal?: AbortSignal }
): Promise<T> {
  const response = await fetch(construirUrlApi(ruta), { method: "GET", signal: options.signal });
  const payload = await leerRespuestaApi<T>(response);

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

function construirUrlApi(ruta: string): string {
  const base = (
    import.meta.env.VITE_API_URL?.trim() ||
    (import.meta.env.PROD ? "/api" : "http://localhost:3000")
  ).replace(/\/+$/, "");
  return `${base}${ruta}`;
}

async function leerRespuestaApi<T>(response: Response): Promise<RespuestaApi<T> | null> {
  try {
    return await response.json();
  } catch (error) {
    if (response.ok || (error instanceof Error && error.name === "AbortError")) {
      throw error;
    }
    return null;
  }
}
