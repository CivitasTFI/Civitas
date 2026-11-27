import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../test/mock-http-client";
import { AVISO_GUARDADO_PENDIENTE } from "./profesionales.constants";

const httpMock = vi.fn<PeticionHttpSimulada>();
const consulta = "?nombre=ana&page=2&limit=2&sortBy=id&order=desc";

function abrirAlta(search = consulta) {
  window.history.replaceState(null, "", `/profesionales/nueva${search}`);
  render(<App />);
}

function formulario() {
  return screen.getByRole("form", { name: "Nuevo profesional" });
}

describe("Alta de Profesional (validación S2)", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockImplementation(async () => {
      throw new Error("No debe invocarse la API en el alta S2");
    });
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("no llama a la API al montar el alta", () => {
    abrirAlta();
    expect(formulario()).toBeVisible();
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("muestra el aviso de guardado pendiente tras un borrador válido sin enviar POST", async () => {
    const user = userEvent.setup();
    abrirAlta();

    const form = formulario();
    await user.type(within(form).getByRole("textbox", { name: "Nombre" }), "Ana");
    await user.type(within(form).getByRole("textbox", { name: "Apellido" }), "García");
    await user.type(within(form).getByRole("textbox", { name: "DNI" }), "30123456");
    await user.type(within(form).getByRole("textbox", { name: "Email" }), "ana@civitas.test");
    await user.type(within(form).getByRole("textbox", { name: "Matrícula" }), "789012");
    await user.type(within(form).getByRole("textbox", { name: "Especialidad" }), "Plomería");
    await user.click(within(form).getByRole("button", { name: "Guardar profesional" }));

    expect(await screen.findByRole("status")).toHaveTextContent(AVISO_GUARDADO_PENDIENTE);
    expect(httpMock).not.toHaveBeenCalled();
    expect(window.location.pathname).toBe("/profesionales/nueva");
  });
});