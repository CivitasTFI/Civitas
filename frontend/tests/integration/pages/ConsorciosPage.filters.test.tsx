import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const httpMock = vi.fn<PeticionHttpSimulada>();

function respuestaVacia() {
  return Response.json({
    success: true,
    data: { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } },
  });
}

function parametrosUltimaConsulta() {
  const ultima = httpMock.mock.calls[httpMock.mock.calls.length - 1];
  return new URL(String(ultima[0]), window.location.origin).searchParams;
}

async function abrirListado(ruta = "/consorcios") {
  window.history.replaceState(null, "", ruta);
  render(<App />);
  await screen.findByRole("form", { name: "Buscar consorcios" });
}

describe("Búsqueda y filtros de Consorcios", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockResolvedValue(respuestaVacia());
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("aplica filtros combinados, conserva el límite y vuelve a la página 1", async () => {
    const user = userEvent.setup();
    await abrirListado("/consorcios?page=3&limit=2");

    await user.type(screen.getByRole("textbox", { name: "Nombre" }), " Torre ");
    await user.type(screen.getByRole("textbox", { name: "Calle" }), " Av. Rivadavia ");
    await user.type(screen.getByRole("textbox", { name: "Ciudad" }), " Buenos Aires ");
    await user.click(screen.getByRole("button", { name: "Buscar" }));

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));
    const urlParams = new URLSearchParams(window.location.search);
    const query = parametrosUltimaConsulta();
    for (const params of [urlParams, query]) {
      expect(params.get("nombre")).toBe("Torre");
      expect(params.get("calle")).toBe("Av. Rivadavia");
      expect(params.get("ciudad")).toBe("Buenos Aires");
      expect(params.get("page")).toBe("1");
      expect(params.get("limit")).toBe("2");
    }
  });

  it("carga los filtros iniciales desde la URL y los consulta", async () => {
    await abrirListado("/consorcios?nombre=torre&ciudad=Rosario&page=2&limit=5");

    expect(screen.getByRole("textbox", { name: "Nombre" })).toHaveValue("torre");
    expect(screen.getByRole("textbox", { name: "Calle" })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: "Ciudad" })).toHaveValue("Rosario");
    expect(parametrosUltimaConsulta().get("nombre")).toBe("torre");
    expect(parametrosUltimaConsulta().get("ciudad")).toBe("Rosario");
    expect(parametrosUltimaConsulta().get("page")).toBe("2");
    expect(parametrosUltimaConsulta().get("limit")).toBe("5");
  });

  it("limpia los filtros y vuelve a la primera página", async () => {
    const user = userEvent.setup();
    await abrirListado("/consorcios?nombre=torre&calle=mitre&page=4&limit=5");

    await user.click(screen.getByRole("button", { name: "Limpiar filtros" }));

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));
    const params = new URLSearchParams(window.location.search);
    expect(params.has("nombre")).toBe(false);
    expect(params.has("calle")).toBe(false);
    expect(params.has("ciudad")).toBe(false);
    expect(params.get("page")).toBe("1");
    expect(params.get("limit")).toBe("5");
  });
});
