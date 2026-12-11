
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";
import type { Profesional } from "../../../src/types/profesional.types";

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

describe("Edición de Profesional", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();

    httpMock.mockImplementation(async (input, options) => {
      const url = String(input);
      const metodo = options?.method ?? "GET";

      if (url === "/api/profesionales/5" && metodo === "GET") {
        return Response.json({ success: true, data: profesional });
      }

      if (url === "/api/profesionales/5" && metodo === "PUT") {
        const body = JSON.parse(String(options?.body)) as Partial<Profesional>;
        return Response.json({
          success: true,
          data: { ...profesional, ...body },
        });
      }

      throw new Error(`Petición no prevista: ${url} ${metodo}`);
    });

    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("precarga con GET, envía PUT y navega al detalle", async () => {
    const user = userEvent.setup();
    abrirEdicion();

    const form = await screen.findByRole("form", { name: "Editar profesional" });

    expect(
      within(form).getByRole("textbox", { name: "Nombre" }),
    ).toHaveValue(profesional.nombre);

    await user.clear(within(form).getByRole("textbox", { name: "Especialidad" }));
    await user.type(
      within(form).getByRole("textbox", { name: "Especialidad" }),
      "Gasista",
    );

    await user.click(within(form).getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() => {
      expect(window.location.pathname).toBe("/profesionales/5");
    });

    const put = httpMock.mock.calls.find(([, options]) => options?.method === "PUT");

    expect(put).toBeDefined();
    expect(JSON.parse(String(put![1]?.body))).toMatchObject({
      especialidad: "Gasista",
    });
  });
});