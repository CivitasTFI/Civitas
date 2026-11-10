import { AxiosError, AxiosHeaders } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("httpClient", () => {
  it.each([false, true])(
    "usa /api sin configuración del navegador con PROD=%s",
    async (production) => {
      vi.stubEnv("PROD", production);
      vi.stubEnv("VITE_API_URL", undefined);
      const { httpClient } = await import("./HttpClient.service");
      expect(httpClient.getUri({ url: "/health" })).toBe("/api/health");
      expect(httpClient.defaults.timeout).toBe(15_000);
      expect(httpClient.defaults.headers["Content-Type"]).toBe("application/json");
    }
  );

  it.each(["", "https://api.example.com"])("ignora la configuración anterior VITE_API_URL=%s", async (base) => {
    vi.stubEnv("VITE_API_URL", base);
    const { httpClient } = await import("./HttpClient.service");
    expect(httpClient.getUri({ url: "/health" })).toBe("/api/health");
  });

  it("conserva la respuesta del transporte para que el consumidor lea su contrato", async () => {
    const { httpClient } = await import("./HttpClient.service");
    const data = { success: true, data: { id: 1 } };
    const respuesta = await httpClient.get("/health", {
      adapter: async (config) => ({
        data, status: 200, statusText: "OK", headers: {}, config,
      }),
    });
    expect(respuesta.status).toBe(200);
    expect(respuesta.data).toEqual(data);
  });
});

describe("isApiErrorBody", () => {
  it("reconoce el formato compartido con detalles opcionales", async () => {
    const { isApiErrorBody } = await import("./HttpClient.service");
    expect(isApiErrorBody({
      success: false,
      error: { code: "NOT_FOUND", message: "No encontrado", details: { id: 1 } },
    })).toBe(true);
  });

  it.each([
    null, undefined, "error", [], { success: true }, { success: false },
    { success: false, error: null }, { success: false, error: "error" },
    { success: false, error: {} },
    { success: false, error: { code: 500, message: "Error" } },
    { success: false, error: { code: "ERROR", message: null } },
  ])("rechaza un cuerpo de error incompleto o inválido: %j", async (body) => {
    const { isApiErrorBody } = await import("./HttpClient.service");
    expect(isApiErrorBody(body)).toBe(false);
  });
});

describe("getErrorMessage", () => {
  async function mensajeHttp(data: unknown, status: number) {
    const { getErrorMessage } = await import("./HttpClient.service");
    const config = { headers: new AxiosHeaders() };
    return getErrorMessage(new AxiosError("Request failed", "ERR_BAD_RESPONSE", config, undefined, {
      data, status, statusText: "Error", headers: {}, config,
    }));
  }

  it("devuelve el mensaje de la API cuando su error tiene el formato esperado", async () => {
    expect(await mensajeHttp({
      success: false, error: { code: "NOT_FOUND", message: "Residente no encontrado" },
    }, 404)).toBe("Residente no encontrado");
  });

  it.each([null, "<html>Error</html>", { success: false, error: null }, { success: false, error: {} }])(
    "informa el estado HTTP sin fallar ante un error no estructurado: %j", async (body) => {
      expect(await mensajeHttp(body, 502)).toBe("Error 502");
    }
  );

  it("distingue tiempo de espera, falta de conexión y errores generales", async () => {
    const { getErrorMessage } = await import("./HttpClient.service");
    expect(getErrorMessage(new AxiosError("timeout", "ECONNABORTED"))).toBe("La petición tardó demasiado.");
    expect(getErrorMessage(new AxiosError("Network Error", "ERR_NETWORK"))).toBe("No hay conexión con el servidor.");
    expect(getErrorMessage(new Error("Falló la consulta"))).toBe("Falló la consulta");
    expect(getErrorMessage(null)).toBe("Error desconocido");
  });
});
