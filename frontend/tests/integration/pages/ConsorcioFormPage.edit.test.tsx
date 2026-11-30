import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../mock-http-client";

const consorcio = {
  id: 1,
  nombre: "Edificio Rivadavia",
  calle: "Av. Rivadavia",
  numero: 4500,
  ciudad: "Buenos Aires",
};

const httpMock = vi.fn<PeticionHttpSimulada>();

function abrirEdicion(ruta = "/consorcios/1/editar?page=2&limit=5") {
  window.history.replaceState(null, "", ruta);
  render(<App />);
}

function instalarRespuestaConsorcio() {
  httpMock.mockImplementation(async (input, opciones) => {
    const ruta = new URL(String(input), window.location.origin).pathname;
    if (ruta === "/api/consorcios/1" && opciones?.method === "GET") {
      return Response.json({ success: true, data: consorcio });
    }
    throw new Error(`Petición no prevista: ${ruta} ${opciones?.method}`);
  });
}

describe("Edición de Consorcio (validación S2)", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    instalarRespuestaConsorcio();
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("precarga el formulario mediante GET y valida sin enviar escrituras", async () => {
    const user = userEvent.setup();
    abrirEdicion();

    const formulario = await screen.findByRole("form", { name: "Editar consorcio" });
    expect(within(formulario).getByRole("textbox", { name: "Nombre" })).toHaveValue(consorcio.nombre);
    expect(within(formulario).getByRole("textbox", { name: "Calle" })).toHaveValue(consorcio.calle);
    expect(within(formulario).getByRole("spinbutton", { name: "Número" })).toHaveValue(consorcio.numero);
    expect(within(formulario).getByRole("textbox", { name: "Ciudad" })).toHaveValue(consorcio.ciudad);
    expect(httpMock).toHaveBeenCalledTimes(1);
    expect(httpMock.mock.calls[0][1]?.method).toBe("GET");

    await user.click(within(formulario).getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByRole("status")).toHaveTextContent(/borrador es válido/i);
    expect(httpMock.mock.calls.every(([, opciones]) => opciones?.method === "GET")).toBe(true);
  });

  it("no consulta la API para un ID inválido", async () => {
    abrirEdicion("/consorcios/abc/editar");

    expect(await screen.findByRole("alert")).toHaveTextContent(/id de consorcio inválido/i);
    expect(screen.queryByRole("form", { name: "Editar consorcio" })).not.toBeInTheDocument();
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("no muestra el formulario si el consorcio no existe", async () => {
    httpMock.mockResolvedValueOnce(Response.json(
      { success: false, error: { code: "NOT_FOUND", message: "Consorcio no encontrado" } },
      { status: 404 },
    ));

    abrirEdicion("/consorcios/999/editar");

    expect(await screen.findByRole("alert")).toHaveTextContent(/consorcio no encontrado/i);
    expect(screen.queryByRole("form", { name: "Editar consorcio" })).not.toBeInTheDocument();
  });

  it("permite reintentar una carga fallida", async () => {
    const user = userEvent.setup();
    httpMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    abrirEdicion();

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudo cargar el consorcio/i);
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByRole("form", { name: "Editar consorcio" })).toBeVisible();
  });

  it("cancelar descarta el borrador y vuelve al detalle conservando la consulta", async () => {
    const user = userEvent.setup();
    abrirEdicion();
    const formulario = await screen.findByRole("form", { name: "Editar consorcio" });

    await user.clear(within(formulario).getByRole("textbox", { name: "Nombre" }));
    await user.type(within(formulario).getByRole("textbox", { name: "Nombre" }), "Cambio temporal");
    await user.click(within(formulario).getByRole("link", { name: "Cancelar" }));

    expect(await screen.findByRole("heading", { name: "Detalle de consorcio" })).toBeVisible();
    expect(window.location.pathname).toBe("/consorcios/1");
    expect(window.location.search).toBe("?page=2&limit=5");
    expect(httpMock.mock.calls.every(([, opciones]) => opciones?.method === "GET")).toBe(true);
  });
});
