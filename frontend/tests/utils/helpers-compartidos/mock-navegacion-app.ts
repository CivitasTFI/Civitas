import { vi } from "vitest";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "./mock-http-client";
import type { Profesional } from "../../../src/types/profesional.types";
import type { UnidadFuncional } from "../../../src/types/unidad-funcional.types";

function metaVacio(total = 0) {
  return { page: 1, limit: 10, total, totalPages: total ? 1 : 0 };
}

export function mockNavegacionApp(
  unidades: UnidadFuncional[] = [],
  profesionales: Profesional[] = [],
) {
  const httpMock = vi.fn<PeticionHttpSimulada>().mockImplementation(async (input, options) => {
    const url = new URL(String(input), "http://localhost:5173");
    const method = options?.method ?? "GET";
    if (method !== "GET") {
      throw new Error(`Petición no prevista en esta prueba: ${url.href}`);
    }

    const unidad = unidades.find((detalle) => url.pathname.endsWith(`/unidades/${detalle.id}`));
    if (unidad) return Response.json({ success: true, data: unidad });
    if (url.pathname.endsWith("/unidades")) {
      return Response.json({
        success: true,
        data: { data: unidades, meta: metaVacio(unidades.length) },
      });
    }

    const profesional = profesionales.find((detalle) => url.pathname.endsWith(`/profesionales/${detalle.id}`));
    if (profesional) return Response.json({ success: true, data: profesional });
    if (url.pathname.endsWith("/profesionales")) {
      return Response.json({
        success: true,
        data: { data: profesionales, meta: metaVacio(profesionales.length) },
      });
    }

    throw new Error(`Petición no prevista en esta prueba: ${url.href}`);
  });

  instalarMockHttpClient(httpMock);
}

/** @deprecated Usar `mockNavegacionApp` cuando la prueba navegue fuera de Unidades. */
export function mockListadoUnidadesVacio(detalles: UnidadFuncional[] = []) {
  mockNavegacionApp(detalles);
}
