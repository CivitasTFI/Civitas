import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listarUnidades } from "./UnidadesApi.service";

const pagina = {
  data: [{ id: 7, piso_dpto: "4° B", consorcio_id: 2 }],
  meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
};

const fetchMock = vi.fn<typeof fetch>();

function urlSolicitada() {
  return new URL(String(fetchMock.mock.calls[0][0]), "http://localhost:5173");
}

describe("listarUnidades", () => {
  beforeEach(() => {
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    vi.stubEnv("VITE_API_URL", undefined);
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(Response.json({ success: true, data: pagina }));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("consulta por GET el backend local y devuelve el resultado paginado sin el envoltorio HTTP", async () => {
    const resultado = await listarUnidades();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(urlSolicitada().href).toBe("http://localhost:3000/unidades");
    expect(fetchMock.mock.calls[0][1]?.method ?? "GET").toBe("GET");
    expect(resultado).toEqual(pagina);
  });

  it("conserva el listado vacío y los metadatos de la API", async () => {
    const vacio = {
      data: [],
      meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
    };
    fetchMock.mockResolvedValue(Response.json({ success: true, data: vacio }));

    await expect(listarUnidades()).resolves.toEqual(vacio);
  });

  it("envía paginación, ordenamiento y filtros codificando el texto de búsqueda", async () => {
    await listarUnidades({
      page: 2,
      limit: 2,
      sortBy: "id",
      order: "desc",
      consorcio_id: 1,
      piso_dpto: "3° A & B",
    });

    const url = urlSolicitada();
    expect(url.origin).toBe("http://localhost:3000");
    expect(url.pathname).toBe("/unidades");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      page: "2",
      limit: "2",
      sortBy: "id",
      order: "desc",
      consorcio_id: "1",
      piso_dpto: "3° A & B",
    });
    expect(url.searchParams.getAll("piso_dpto")).toHaveLength(1);
  });

  it("omite los parámetros que no tienen un valor definido", async () => {
    await listarUnidades({ page: undefined, consorcio_id: undefined, piso_dpto: undefined });

    expect(urlSolicitada().search).toBe("");
  });

  it.each([
    { base: "http://localhost:4000", destino: "http://localhost:4000/unidades" },
    { base: "https://api.example.com/api/", destino: "https://api.example.com/api/unidades" },
  ])("respeta VITE_API_URL=$base y une correctamente la ruta", async ({ base, destino }) => {
    vi.stubEnv("VITE_API_URL", base);

    await listarUnidades();

    expect(urlSolicitada().href).toBe(destino);
  });

  it("admite una base relativa configurada para el proxy de Nginx", async () => {
    vi.stubEnv("VITE_API_URL", "/api/");

    await listarUnidades();

    expect(urlSolicitada().pathname).toBe("/api/unidades");
  });

  it("usa /api como base predeterminada en producción", async () => {
    vi.stubEnv("DEV", false);
    vi.stubEnv("PROD", true);

    await listarUnidades();

    expect(String(fetchMock.mock.calls[0][0])).toBe("/api/unidades");
  });

  it("usa el valor predeterminado de producción si VITE_API_URL está vacía", async () => {
    vi.stubEnv("DEV", false);
    vi.stubEnv("PROD", true);
    vi.stubEnv("VITE_API_URL", "");

    await listarUnidades();

    expect(String(fetchMock.mock.calls[0][0])).toBe("/api/unidades");
  });

  it.each([
    { status: 400, code: "INVALID_QUERY", message: "El parámetro page debe ser un entero seguro positivo" },
    { status: 500, code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor" },
  ])("rechaza el error HTTP $status conservando su código y mensaje", async ({ status, code, message }) => {
    fetchMock.mockResolvedValue(Response.json({
      success: false,
      error: { code, message },
    }, { status }));

    const consulta = listarUnidades();

    await expect(consulta).rejects.toBeInstanceOf(Error);
    await expect(consulta).rejects.toMatchObject({ status, code, message });
  });

  it("rechaza una respuesta HTTP de error aunque su cuerpo no sea JSON", async () => {
    fetchMock.mockResolvedValue(new Response("<html>Bad Gateway</html>", {
      status: 502,
      headers: { "Content-Type": "text/html" },
    }));

    const consulta = listarUnidades();

    await expect(consulta).rejects.toBeInstanceOf(Error);
    await expect(consulta).rejects.toMatchObject({
      status: 502,
      message: expect.stringMatching(/\S/),
    });
  });

  it("propaga un error de conexión sin convertirlo en un resultado vacío", async () => {
    const error = new TypeError("Failed to fetch");
    fetchMock.mockRejectedValue(error);

    await expect(listarUnidades()).rejects.toBe(error);
  });

  it("pasa la señal de cancelación a fetch", async () => {
    const controller = new AbortController();

    await listarUnidades({}, { signal: controller.signal });

    expect(fetchMock.mock.calls[0][1]?.signal).toBe(controller.signal);
  });

  it("propaga la cancelación para que la pantalla pueda ignorar respuestas anteriores", async () => {
    const controller = new AbortController();
    const error = new DOMException("La petición fue cancelada", "AbortError");
    controller.abort();
    fetchMock.mockRejectedValue(error);

    await expect(
      listarUnidades({}, { signal: controller.signal })
    ).rejects.toBe(error);
  });
});
