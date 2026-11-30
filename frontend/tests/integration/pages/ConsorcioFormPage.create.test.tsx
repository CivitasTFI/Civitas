import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../mock-http-client";

const httpMock = vi.fn<PeticionHttpSimulada>();

function abrirAlta(ruta = "/consorcios/nuevo") {
  window.history.replaceState(null, "", ruta);
  render(<App />);
}

async function completarFormulario(user: ReturnType<typeof userEvent.setup>) {
  const formulario = screen.getByRole("form", { name: "Nuevo consorcio" });
  await user.type(within(formulario).getByRole("textbox", { name: "Nombre" }), "Torre Sol");
  await user.type(within(formulario).getByRole("textbox", { name: "Calle" }), "Av. Mitre");
  await user.type(within(formulario).getByRole("spinbutton", { name: "Número" }), "4500.5");
  await user.type(within(formulario).getByRole("textbox", { name: "Ciudad" }), "Buenos Aires");
  return formulario;
}

describe("Alta de Consorcio (validación S2)", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("muestra el formulario vacío sin consultar la API", async () => {
    abrirAlta("/consorcios/nuevo?nombre=rivadavia&page=2&limit=5");

    const formulario = await screen.findByRole("form", { name: "Nuevo consorcio" });
    expect(within(formulario).getByRole("textbox", { name: "Nombre" })).toHaveValue("");
    expect(within(formulario).getByRole("textbox", { name: "Calle" })).toHaveValue("");
    expect(within(formulario).getByRole("spinbutton", { name: "Número" })).toHaveValue(null);
    expect(within(formulario).getByRole("textbox", { name: "Ciudad" })).toHaveValue("");
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("muestra el aviso pendiente al validar datos correctos y no envía escrituras", async () => {
    const user = userEvent.setup();
    abrirAlta();
    const formulario = await completarFormulario(user);

    await user.click(within(formulario).getByRole("button", { name: "Guardar consorcio" }));

    expect(await screen.findByRole("status")).toHaveTextContent(/borrador es válido/i);
    expect(screen.getByRole("status")).toHaveTextContent(/guardado está pendiente/i);
    expect(httpMock).not.toHaveBeenCalled();
    expect(window.location.pathname).toBe("/consorcios/nuevo");
  });

  it("no marca como válido un borrador con textos vacíos o solo espacios", async () => {
    const user = userEvent.setup();
    abrirAlta();
    const formulario = await screen.findByRole("form", { name: "Nuevo consorcio" });

    await user.type(within(formulario).getByRole("textbox", { name: "Nombre" }), "   ");
    await user.type(within(formulario).getByRole("textbox", { name: "Calle" }), "Mitre");
    await user.type(within(formulario).getByRole("spinbutton", { name: "Número" }), "500");
    await user.type(within(formulario).getByRole("textbox", { name: "Ciudad" }), "Rosario");
    await user.click(within(formulario).getByRole("button", { name: "Guardar consorcio" }));

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("cancelar descarta el borrador y vuelve al listado conservando la consulta", async () => {
    const user = userEvent.setup();
    abrirAlta("/consorcios/nuevo?nombre=rivadavia&page=2&limit=5");
    const formulario = await completarFormulario(user);

    await user.click(within(formulario).getByRole("link", { name: "Volver al listado" }));

    expect(window.location.pathname).toBe("/consorcios");
    expect(window.location.search).toBe("?nombre=rivadavia&page=2&limit=5");
    expect(httpMock.mock.calls.every(([, opciones]) => opciones?.method === "GET")).toBe(true);
  });
});
