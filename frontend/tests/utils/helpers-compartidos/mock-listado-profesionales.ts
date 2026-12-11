import { vi } from "vitest";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "./mock-http-client";
import type { Profesional } from "../../../src/types/profesional.types";

export function mockListadoProfesionalesVacio(detalles: Profesional[] = []) {
  const httpMock = vi.fn<PeticionHttpSimulada>().mockImplementation(async (input, options) => {
    const url = new URL(String(input), "http://localhost:5173");
    const profesional = detalles.find((detalle) => url.pathname.endsWith(`/profesionales/${detalle.id}`));
    if ((options?.method ?? "GET") !== "GET" || (!url.pathname.endsWith("/profesionales") && !profesional)) {
      throw new Error(`Petición no prevista en esta prueba: ${url.href}`);
    }

    if (profesional) return Response.json({ success: true, data: profesional });

    return Response.json({
      success: true,
      data: { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } },
    });
  });

  instalarMockHttpClient(httpMock);
}
