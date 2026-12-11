import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const httpMock = vi.fn<PeticionHttpSimulada>();

function respuestaListado() {
  return Response.json({
    success: true,
    data: {
      data: [],
      meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
    },
  });
}

function ultimaConsulta() {
  const ultima = httpMock.mock.calls[httpMock.mock.calls.length - 1];
  return new URL(String(ultima[0]), window.location.origin).searchParams;
}

async function abrirListado(ruta = "/profesionales") {
  window.history.replaceState(null, "", ruta);
  render(<App />);
  await screen.findByRole("form", { name: "Buscar profesionales" });
}

describe("Búsqueda, filtro y orden de Profesionales", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockImplementation(async () => respuestaListado());
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("aplica filtros al buscar y reinicia la página", async () => {
    const user = userEvent.setup();
    await abrirListado("/profesionales?page=3&limit=2");

    await user.type(screen.getByRole("textbox", { name: "Nombre" }), " ana ");
    await user.type(screen.getByRole("textbox", { name: "Apellido" }), "gar");
    await user.type(screen.getByRole("textbox", { name: "Especialidad" }), "plom");
    await user.type(screen.getByRole("textbox", { name: "Matrícula" }), "789");
    await user.click(screen.getByRole("button", { name: /^Buscar$/ }));

    await waitFor(() => expect(httpMock.mock.calls.length).toBeGreaterThan(1));
    for (const params of [new URLSearchParams(window.location.search), ultimaConsulta()]) {
      expect(params.get("nombre")).toBe("ana");
      expect(params.get("apellido")).toBe("gar");
      expect(params.get("especialidad")).toBe("plom");
      expect(params.get("matricula")).toBe("789");
      expect(params.get("page")).toBe("1");
      expect(params.get("limit")).toBe("2");
    }
  });

  it("cambia el orden por ID en la URL y en la consulta", async () => {
    const user = userEvent.setup();
    await abrirListado();

    await user.selectOptions(screen.getByRole("combobox", { name: "Orden por ID" }), "desc");

    await waitFor(() => expect(httpMock.mock.calls.length).toBeGreaterThan(1));
    for (const params of [new URLSearchParams(window.location.search), ultimaConsulta()]) {
      expect(params.get("sortBy")).toBe("id");
      expect(params.get("order")).toBe("desc");
      expect(params.get("page")).toBe("1");
    }
  });

  it("limpia los filtros sin borrar el orden", async () => {
    const user = userEvent.setup();
    await abrirListado("/profesionales?nombre=ana&order=desc&page=2");

    await user.click(screen.getByRole("button", { name: "Limpiar filtros" }));

    await waitFor(() => expect(httpMock.mock.calls.length).toBeGreaterThan(1));
    const params = new URLSearchParams(window.location.search);
    expect(params.get("nombre")).toBeNull();
    expect(params.get("order")).toBe("desc");
    expect(params.get("page")).toBe("1");
  });
});
