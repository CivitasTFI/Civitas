import { render, screen, waitFor, within } from "@testing-library/react";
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

const consulta = "?nombre=ana&page=2&limit=2&sortBy=id&order=desc";
const httpMock = vi.fn<PeticionHttpSimulada>();

function respuestaDetalle(data = profesional) {
  return Response.json({ success: true, data });
}

function abrirDetalle(ruta = `/profesionales/5${consulta}`) {
  window.history.replaceState(null, "", ruta);
  render(<App />);
}

describe("Detalle de Profesional", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockImplementation(async () => respuestaDetalle());
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("consulta GET /profesionales/:id y muestra todos los campos", async () => {
    abrirDetalle();

    await screen.findByRole("region", { name: "Datos del profesional" });
    const main = within(screen.getByRole("main"));
    for (const valor of [
      String(profesional.id),
      profesional.nombre,
      profesional.apellido,
      profesional.dni,
      profesional.email,
      profesional.telefono,
      profesional.matricula,
      profesional.especialidad,
    ]) {
      expect(main.getByText(valor, { exact: true })).toBeVisible();
    }
    expect(String(httpMock.mock.calls[0][0])).toBe("/api/profesionales/5");
    expect(screen.getByRole("link", { name: "Editar profesional" })).toHaveAttribute(
      "href",
      `/profesionales/5/editar${consulta}`,
    );
  });

  it("informa cuando el profesional no existe", async () => {
    httpMock.mockImplementation(async () =>
      Response.json(
        { success: false, error: { code: "NOT_FOUND", message: "Profesional no encontrado" } },
        { status: 404 },
      ),
    );

    abrirDetalle(`/profesionales/999${consulta}`);

    expect(await screen.findByRole("alert")).toHaveTextContent(/profesional no encontrado/i);
    expect(screen.getByRole("link", { name: "Volver al listado" })).toHaveAttribute(
      "href",
      `/profesionales${consulta}`,
    );
  });

  it("muestra carga mientras la consulta está pendiente", async () => {
    httpMock.mockReturnValue(new Promise<Response>(() => {}));

    abrirDetalle();

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("status")).toHaveTextContent(/cargando profesional/i);
  });
});