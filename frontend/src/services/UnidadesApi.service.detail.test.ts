import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { obtenerUnidad, UnidadesApiError } from "./UnidadesApi.service";

const unidad = { id: 7, piso_dpto: "4° B", consorcio_id: 2 };
const fetchMock = vi.fn<typeof fetch>();

function urlSolicitada() {
  return new URL(String(fetchMock.mock.calls[0][0]), "http://localhost:5173");
}

describe("obtenerUnidad", () => {
  beforeEach(() => {
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    vi.stubEnv("VITE_API_URL", undefined);
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(Response.json({ success: true, data: unidad }));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it.each([7, 12])("consulta GET /unidades/%s y devuelve la unidad sin el envoltorio HTTP", async (id) => {
    const esperada = { ...unidad, id };
    fetchMock.mockResolvedValue(Response.json({ success: true, data: esperada }));

    const resultado = await obtenerUnidad(id);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(urlSolicitada().href).toBe(`http://localhost:3000/unidades/${id}`);
    expect(fetchMock.mock.calls[0][1]?.method ?? "GET").toBe("GET");
    expect(resultado).toEqual(esperada);
  });

  it("respeta una base absoluta configurada y evita duplicar la barra de la ruta", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.com/api/");

    await obtenerUnidad(7);

    expect(urlSolicitada().href).toBe("https://api.example.com/api/unidades/7");
  });

  it("admite una base relativa para consultar mediante el proxy", async () => {
    vi.stubEnv("VITE_API_URL", "/api/");

    await obtenerUnidad(7);

    expect(String(fetchMock.mock.calls[0][0])).toBe("/api/unidades/7");
  });

  it("usa /api por defecto en producción", async () => {
    vi.stubEnv("DEV", false);
    vi.stubEnv("PROD", true);

    await obtenerUnidad(7);

    expect(String(fetchMock.mock.calls[0][0])).toBe("/api/unidades/7");
  });

  it.each([
    { id: 0, status: 400, code: "INVALID_ID", message: "El ID debe ser un entero seguro positivo" },
    { id: 999, status: 404, code: "NOT_FOUND", message: "Unidad funcional no encontrada" },
    { id: 7, status: 500, code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor" },
  ])("conserva el error $status $code al consultar la unidad $id", async ({ id, status, code, message }) => {
    fetchMock.mockResolvedValue(Response.json({
      success: false,
      error: { code, message },
    }, { status }));

    const consulta = obtenerUnidad(id);

    await expect(consulta).rejects.toBeInstanceOf(UnidadesApiError);
    await expect(consulta).rejects.toMatchObject({ status, code, message });
  });

  it("conserva el estado HTTP cuando el error no tiene un cuerpo JSON", async () => {
    fetchMock.mockResolvedValue(new Response("<html>Bad Gateway</html>", {
      status: 502,
      headers: { "Content-Type": "text/html" },
    }));

    const consulta = obtenerUnidad(7);

    await expect(consulta).rejects.toBeInstanceOf(UnidadesApiError);
    await expect(consulta).rejects.toMatchObject({
      status: 502,
      message: expect.stringMatching(/\S/),
    });
  });

  it("propaga un fallo de conexión sin convertirlo en una unidad inexistente", async () => {
    const error = new TypeError("Failed to fetch");
    fetchMock.mockRejectedValue(error);

    await expect(obtenerUnidad(7)).rejects.toBe(error);
  });

  it("envía la señal de cancelación a fetch", async () => {
    const controller = new AbortController();

    await obtenerUnidad(7, { signal: controller.signal });

    expect(fetchMock.mock.calls[0][1]?.signal).toBe(controller.signal);
  });

  it("propaga la cancelación de la petición", async () => {
    const controller = new AbortController();
    const error = new DOMException("La petición fue cancelada", "AbortError");
    controller.abort();
    fetchMock.mockRejectedValue(error);

    await expect(obtenerUnidad(7, { signal: controller.signal })).rejects.toBe(error);
  });
});
