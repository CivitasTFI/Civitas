import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { reemplazarUnidad, UnidadesApiError } from "./UnidadesApi.service";

const datos = { piso_dpto: "PB D", consorcio_id: 2 };
const unidad = { id: 7, ...datos };
const fetchMock = vi.fn<typeof fetch>();

describe("reemplazarUnidad", () => {
  beforeEach(() => {
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    vi.stubEnv("VITE_API_URL", undefined);
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(Response.json({ success: true, data: unidad }, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it.each([7, 12])("envía PUT /unidades/%s con ambos campos como JSON y devuelve la unidad actualizada", async (id) => {
    const esperada = { ...unidad, id };
    fetchMock.mockResolvedValue(Response.json({ success: true, data: esperada }, { status: 200 }));

    const resultado = await reemplazarUnidad(id, datos);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(String(url)).toBe(`http://localhost:3000/unidades/${id}`);
    expect(options?.method).toBe("PUT");
    expect(new Headers(options?.headers).get("Content-Type")).toMatch(/^application\/json\b/i);
    expect(JSON.parse(String(options?.body))).toEqual(datos);
    expect(resultado).toEqual(esperada);
  });

  it("respeta VITE_API_URL absoluta y evita duplicar la barra de la ruta", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.com/api/");

    await reemplazarUnidad(7, datos);

    expect(String(fetchMock.mock.calls[0][0])).toBe("https://api.example.com/api/unidades/7");
  });

  it("admite una base relativa para editar mediante el proxy de Nginx", async () => {
    vi.stubEnv("VITE_API_URL", "/api/");

    await reemplazarUnidad(7, datos);

    expect(String(fetchMock.mock.calls[0][0])).toBe("/api/unidades/7");
  });

  it("usa /api por defecto en producción", async () => {
    vi.stubEnv("DEV", false);
    vi.stubEnv("PROD", true);

    await reemplazarUnidad(7, datos);

    expect(String(fetchMock.mock.calls[0][0])).toBe("/api/unidades/7");
  });

  it("conserva el estado, código, mensaje y detalles de un error de validación del backend", async () => {
    const error = {
      code: "VALIDATION_ERROR",
      message: "Los datos enviados no son válidos",
      details: [{ path: ["piso_dpto"], message: "El piso y departamento debe tener hasta 20 caracteres" }],
    };
    fetchMock.mockResolvedValue(Response.json({ success: false, error }, { status: 400 }));

    const edicion = reemplazarUnidad(7, datos);

    await expect(edicion).rejects.toBeInstanceOf(UnidadesApiError);
    await expect(edicion).rejects.toMatchObject({ status: 400, ...error });
  });

  it.each([
    { caso: "unidad inexistente", status: 404, code: "NOT_FOUND", message: "Unidad funcional no encontrada" },
    { caso: "consorcio inexistente", status: 404, code: "NOT_FOUND", message: "Consorcio no encontrado" },
    { caso: "cuerpo demasiado grande", status: 413, code: "PAYLOAD_TOO_LARGE", message: "El cuerpo de la petición supera el tamaño permitido" },
    { caso: "fallo interno", status: 500, code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor" },
  ])("rechaza el error HTTP $status por $caso conservando su código y mensaje", async ({ status, code, message }) => {
    fetchMock.mockResolvedValue(Response.json({ success: false, error: { code, message } }, { status }));

    const edicion = reemplazarUnidad(7, datos);

    await expect(edicion).rejects.toBeInstanceOf(UnidadesApiError);
    await expect(edicion).rejects.toMatchObject({ status, code, message });
  });

  it("conserva el estado HTTP y ofrece un mensaje de edición cuando el error no es JSON", async () => {
    fetchMock.mockResolvedValue(new Response("<html>Bad Gateway</html>", {
      status: 502,
      headers: { "Content-Type": "text/html" },
    }));

    const edicion = reemplazarUnidad(7, datos);

    await expect(edicion).rejects.toBeInstanceOf(UnidadesApiError);
    await expect(edicion).rejects.toMatchObject({
      status: 502,
      code: "HTTP_ERROR",
      message: expect.stringMatching(/no se pudo (actualizar|reemplazar|guardar|editar)/i),
    });
  });

  it("propaga el fallo de conexión sin devolver una unidad actualizada", async () => {
    const error = new TypeError("Failed to fetch");
    fetchMock.mockRejectedValue(error);

    await expect(reemplazarUnidad(7, datos)).rejects.toBe(error);
  });

  it("envía la señal de cancelación a fetch", async () => {
    const controller = new AbortController();

    await reemplazarUnidad(7, datos, { signal: controller.signal });

    expect(fetchMock.mock.calls[0][1]?.signal).toBe(controller.signal);
  });

  it("propaga la cancelación para que la pantalla no confirme una edición al abandonarla", async () => {
    const error = new DOMException("La petición fue cancelada", "AbortError");
    const controller = new AbortController();
    controller.abort();
    fetchMock.mockRejectedValue(error);

    await expect(reemplazarUnidad(7, datos, { signal: controller.signal })).rejects.toBe(error);
  });

  it.each([
    { caso: "indica success false", payload: { success: false, error: { code: "NOT_FOUND", message: "Unidad funcional no encontrada" } } },
    { caso: "no incluye data", payload: { success: true } },
    { caso: "incluye data null", payload: { success: true, data: null } },
    { caso: "no incluye el ID de la unidad", payload: { success: true, data: { ...datos } } },
    { caso: "devuelve otra unidad", payload: { success: true, data: { ...unidad, id: 12 } } },
  ])("rechaza una respuesta 200 que $caso", async ({ payload }) => {
    fetchMock.mockResolvedValue(Response.json(payload, { status: 200 }));

    const edicion = reemplazarUnidad(7, datos);

    await expect(edicion).rejects.toBeInstanceOf(UnidadesApiError);
    await expect(edicion).rejects.toMatchObject({
      status: 200,
      code: "INVALID_RESPONSE",
      message: expect.stringMatching(/\S/),
    });
  });

  it("rechaza un cuerpo JSON malformado aunque el estado HTTP sea 200", async () => {
    fetchMock.mockResolvedValue(new Response('{"success":true,"data":', {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }));

    await expect(reemplazarUnidad(7, datos)).rejects.toBeInstanceOf(SyntaxError);
  });
});
