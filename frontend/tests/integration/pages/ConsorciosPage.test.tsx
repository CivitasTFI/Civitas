import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const consorcio = {
  id: 1,
  nombre: "Edificio Rivadavia",
  calle: "Av. Rivadavia",
  numero: 4500,
  ciudad: "Buenos Aires",
};

const respuestaListado = {
  data: [consorcio],
  meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
};

const httpMock = vi.fn<PeticionHttpSimulada>();

function abrirListado() {
  window.history.replaceState(null, "", "/consorcios");
  render(<App />);
}

describe("Listado de Consorcios", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockResolvedValue(Response.json({ success: true, data: respuestaListado }));
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("muestra carga mientras espera la consulta", async () => {
    let resolver!: (respuesta: Response) => void;
    httpMock.mockImplementationOnce(
      () => new Promise<Response>((resolve) => {
        resolver = resolve;
      }),
    );

    abrirListado();

    expect(screen.getByRole("status")).toHaveTextContent(/cargando consorcios/i);

    resolver(Response.json({ success: true, data: respuestaListado }));
    expect(await screen.findByRole("table", { name: "Consorcios" })).toBeVisible();
  });

  it("consulta el listado y muestra los campos del consorcio", async () => {
    abrirListado();

    const tabla = await screen.findByRole("table", { name: "Consorcios" });

    expect(httpMock).toHaveBeenCalledTimes(1);
    expect(new URL(String(httpMock.mock.calls[0][0]), window.location.origin).pathname)
      .toBe("/api/consorcios");
    expect(httpMock.mock.calls[0][1]?.method).toBe("GET");
    for (const columna of ["ID", "Nombre", "Calle", "Número", "Ciudad"]) {
      expect(within(tabla).getByRole("columnheader", { name: columna })).toBeVisible();
    }
    expect(within(tabla).getByRole("link", { name: consorcio.nombre })).toHaveAttribute(
      "href",
      "/consorcios/1",
    );
    expect(within(tabla).getByText(consorcio.calle)).toBeVisible();
    expect(within(tabla).getByText(String(consorcio.numero))).toBeVisible();
    expect(within(tabla).getByText(consorcio.ciudad)).toBeVisible();
  });

  it("muestra un mensaje cuando no hay consorcios", async () => {
    httpMock.mockResolvedValueOnce(Response.json({
      success: true,
      data: { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } },
    }));

    abrirListado();

    expect(await screen.findByText(/no hay consorcios/i)).toBeVisible();
  });

  it("muestra un error cuando falla la consulta", async () => {
    httpMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    abrirListado();

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudieron cargar los consorcios/i);
  });
});
