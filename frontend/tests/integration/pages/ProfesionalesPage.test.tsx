import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";
import type { Profesional } from "../../../src/types/profesional.types";

const profesionalB: Profesional = {
  id: 5,
  nombre: "Ana",
  apellido: "García",
  dni: "30123456",
  email: "ana@civitas.test",
  telefono: "1112345678",
  matricula: "789012",
  especialidad: "Plomería",
};

const profesionalC: Profesional = {
  id: 8,
  nombre: "Bruno",
  apellido: "López",
  dni: "28987654",
  email: "bruno@civitas.test",
  telefono: "1198765432",
  matricula: "456789",
  especialidad: "Electricidad",
};

const pagina = {
  data: [profesionalB, profesionalC],
  meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
};

const httpMock = vi.fn<PeticionHttpSimulada>();

describe("Listado de Profesionales", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/profesionales");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockResolvedValue(Response.json({ success: true, data: pagina }));
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("consume GET /profesionales y muestra los campos en una tabla accesible", async () => {
    render(<App />);

    const table = await screen.findByRole("table", { name: "Profesionales" });

    expect(httpMock).toHaveBeenCalledTimes(1);
    expect(new URL(String(httpMock.mock.calls[0][0]), window.location.origin).pathname).toBe("/api/profesionales");
    for (const nombre of ["ID", "Nombre y apellido", "Especialidad", "Matrícula"]) {
      expect(within(table).getByRole("columnheader", { name: nombre })).toBeVisible();
    }
    expect(within(table).getByRole("link", { name: "Ana García" })).toHaveAttribute(
      "href",
      "/profesionales/5",
    );
  });

  it("muestra un error recuperable y permite reintentar", async () => {
    httpMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudieron cargar los profesionales/i);
    httpMock.mockResolvedValue(Response.json({ success: true, data: pagina }));
    await userEvent.setup().click(screen.getByRole("button", { name: "Reintentar" }));
    await screen.findByRole("table", { name: "Profesionales" });
  });

  it("cancela la consulta pendiente al abandonar el listado", async () => {
    const abortados: AbortSignal[] = [];
    httpMock.mockImplementation((_input, options) => {
      if (options?.signal) {
        abortados.push(options.signal);
        options.signal.addEventListener("abort", () => {}, { once: true });
      }
      return new Promise<Response>(() => {});
    });

    const { unmount } = render(<App />);
    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    unmount();
    await waitFor(() => expect(abortados[0]?.aborted).toBe(true));
  });
});