import { vi } from "vitest";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "./mock-http-client";
import type { UnidadFuncional } from "../src/types/unidad-funcional.types";

export function mockListadoUnidadesVacio(detalles: UnidadFuncional[] = []) {
  const httpMock = vi.fn<PeticionHttpSimulada>().mockImplementation(async (input, options) => {
    const url = new URL(String(input), "http://localhost:5173");
    const unidad = detalles.find((detalle) => url.pathname.endsWith(`/unidades/${detalle.id}`));
    if ((options?.method ?? "GET") !== "GET" || (!url.pathname.endsWith("/unidades") && !unidad)) {
      throw new Error(`Petición no prevista en esta prueba: ${url.href}`);
    }

    if (unidad) return Response.json({ success: true, data: unidad });

    return Response.json({
      success: true,
      data: { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } },
    });
  });

  instalarMockHttpClient(httpMock);
}
