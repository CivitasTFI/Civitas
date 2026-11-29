import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../test/mock-http-client";
import type { Profesional } from "../types/profesional.types";
import { AVISO_GUARDADO_PENDIENTE } from "./profesionales.constants";

const profesional: Profesional = {
  id: 5,
  nombre: "Ana",
  apellido: "García",
  dni: "30123456",
  email: "ana@civitas.test",
  telefono: "1112345678",
  matricula: "789012",
  especialidad: "Plomería",
};

const httpMock = vi.fn<PeticionHttpSimulada>();

function abrirEdicion() {
  window.history.replaceState(null, "", "/profesionales/5/editar?page=2");
  render(<App />);
}

describe("Edición de Profesional (validación S2)", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockImplementation(async (input, options) => {
      if (String(input) === "/api/profesionales/5" && (options?.method ?? "GET") === "GET") {
        return Response.json({ success: true, data: profesional });
      }
      throw new Error(`Petición no prevista: ${String(input)}`);
    });
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("precarga los campos mediante GET y no envía PUT al validar", async () => {
    const user = userEvent.setup();
    abrirEdicion();

    const form = await screen.findByRole("form", { name: "Editar profesional" });
    expect(within(form).getByRole("textbox", { name: "Nombre" })).toHaveValue(profesional.nombre);
    expect(httpMock).toHaveBeenCalledTimes(1);

    await user.clear(within(form).getByRole("textbox", { name: "Teléfono" }));
    await user.type(within(form).getByRole("textbox", { name: "Teléfono" }), "1199998888");
    await user.click(within(form).getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByRole("status")).toHaveTextContent(AVISO_GUARDADO_PENDIENTE);
    expect(httpMock).toHaveBeenCalledTimes(1);
    expect(httpMock.mock.calls.some(([, options]) => options?.method === "PUT")).toBe(false);
  });
});