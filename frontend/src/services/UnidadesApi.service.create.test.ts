import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { crearUnidad, UnidadesApiError } from "./UnidadesApi.service";

const datos = { piso_dpto: "4° B", consorcio_id: 2 };
const unidad = { id: 7, ...datos };
const fetchMock = vi.fn<typeof fetch>();

describe("crearUnidad", () => {
  beforeEach(() => {
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    vi.stubEnv("VITE_API_URL", undefined);
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(Response.json({ success: true, data: unidad }, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("envía POST /unidades con los campos editables como JSON y devuelve la unidad creada por la API", async () => {
    const resultado = await crearUnidad(datos);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("http://localhost:3000/unidades");
    expect(options?.method).toBe("POST");
    expect(new Headers(options?.headers).get("Content-Type")).toMatch(/^application\/json\b/i);
    expect(JSON.parse(String(options?.body))).toEqual(datos);
    expect(resultado).toEqual(unidad);
  });

  it("respeta VITE_API_URL absoluta y evita duplicar la barra de la ruta", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.com/api/");

    await crearUnidad(datos);

    expect(String(fetchMock.mock.calls[0][0])).toBe("https://api.example.com/api/unidades");
  });

  it("admite una base relativa para crear mediante el proxy de Nginx", async () => {
    vi.stubEnv("VITE_API_URL", "/api/");

    await crearUnidad(datos);

    expect(String(fetchMock.mock.calls[0][0])).toBe("/api/unidades");
  });

  it("usa /api por defecto en producción", async () => {
    vi.stubEnv("DEV", false);
    vi.stubEnv("PROD", true);

    await crearUnidad(datos);

    expect(String(fetchMock.mock.calls[0][0])).toBe("/api/unidades");
  });

  it("conserva el estado, código, mensaje y detalles de un error de validación del backend", async () => {
    const error = {
      code: "VALIDATION_ERROR",
      message: "Los datos enviados no son válidos",
      details: [{ path: ["consorcio_id"], message: "El ID de consorcio debe ser un entero seguro positivo" }],
    };
    fetchMock.mockResolvedValue(Response.json({ success: false, error }, { status: 400 }));

    const alta = crearUnidad(datos);

    await expect(alta).rejects.toBeInstanceOf(UnidadesApiError);
    await expect(alta).rejects.toMatchObject({ status: 400, ...error });
  });

  it.each([
    { status: 404, code: "NOT_FOUND", message: "Consorcio no encontrado" },
    { status: 413, code: "PAYLOAD_TOO_LARGE", message: "El cuerpo de la petición supera el tamaño permitido" },
    { status: 500, code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor" },
  ])("rechaza el error HTTP $status conservando su código y mensaje", async ({ status, code, message }) => {
    fetchMock.mockResolvedValue(Response.json({ success: false, error: { code, message } }, { status }));

    const alta = crearUnidad(datos);

    await expect(alta).rejects.toBeInstanceOf(UnidadesApiError);
    await expect(alta).rejects.toMatchObject({ status, code, message });
  });

  it("conserva el estado HTTP y ofrece un mensaje de creación cuando el error no es JSON", async () => {
    fetchMock.mockResolvedValue(new Response("<html>Bad Gateway</html>", {
      status: 502,
      headers: { "Content-Type": "text/html" },
    }));

    const alta = crearUnidad(datos);

    await expect(alta).rejects.toBeInstanceOf(UnidadesApiError);
    await expect(alta).rejects.toMatchObject({
      status: 502,
      code: "HTTP_ERROR",
      message: expect.stringMatching(/no se pudo (crear|guardar)/i),
    });
  });

  it("propaga el fallo de conexión sin devolver una unidad creada", async () => {
    const error = new TypeError("Failed to fetch");
    fetchMock.mockRejectedValue(error);

    await expect(crearUnidad(datos)).rejects.toBe(error);
  });

  it("envía la señal de cancelación a fetch", async () => {
    const controller = new AbortController();

    await crearUnidad(datos, { signal: controller.signal });

    expect(fetchMock.mock.calls[0][1]?.signal).toBe(controller.signal);
  });

  it("propaga la cancelación para que la pantalla no confirme un guardado al abandonarla", async () => {
    const error = new DOMException("La petición fue cancelada", "AbortError");
    const controller = new AbortController();
    controller.abort();
    fetchMock.mockRejectedValue(error);

    await expect(crearUnidad(datos, { signal: controller.signal })).rejects.toBe(error);
  });

  it.each([
    { caso: "indica success false", payload: { success: false, error: { code: "CONFLICT", message: "No se pudo crear la unidad" } } },
    { caso: "no incluye data", payload: { success: true } },
    { caso: "incluye data null", payload: { success: true, data: null } },
    { caso: "no incluye el ID de la unidad", payload: { success: true, data: { ...datos } } },
  ])("rechaza una respuesta 201 que $caso", async ({ payload }) => {
    fetchMock.mockResolvedValue(Response.json(payload, { status: 201 }));

    const alta = crearUnidad(datos);

    await expect(alta).rejects.toBeInstanceOf(UnidadesApiError);
    await expect(alta).rejects.toMatchObject({
      status: 201,
      code: "INVALID_RESPONSE",
      message: expect.stringMatching(/\S/),
    });
  });

  it("rechaza un cuerpo JSON malformado aunque el estado HTTP sea 201", async () => {
    fetchMock.mockResolvedValue(new Response('{"success":true,"data":', {
      status: 201,
      headers: { "Content-Type": "application/json" },
    }));

    await expect(crearUnidad(datos)).rejects.toBeInstanceOf(SyntaxError);
  });
});
