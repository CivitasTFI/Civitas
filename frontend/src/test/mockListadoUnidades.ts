import { vi } from "vitest";

export function mockListadoUnidadesVacio() {
  const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (input, options) => {
    const url = new URL(String(input), "http://localhost:5173");
    if (!url.pathname.endsWith("/unidades") || (options?.method ?? "GET") !== "GET") {
      throw new Error(`Petición no prevista en esta prueba: ${url.href}`);
    }

    return Response.json({
      success: true,
      data: { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } },
    });
  });

  vi.stubGlobal("fetch", fetchMock);
}
