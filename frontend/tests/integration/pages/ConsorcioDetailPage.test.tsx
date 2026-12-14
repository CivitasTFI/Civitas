import { render, screen } from "@testing-library/react";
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

const httpMock = vi.fn<PeticionHttpSimulada>();

function abrirDetalle(ruta = "/consorcios/1", state?: Record<string, unknown>) {
  window.history.replaceState(state ? { usr: state, key: "test" } : null, "", ruta);
  render(<App />);
}

describe("Detalle de Consorcio", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockResolvedValue(Response.json({ success: true, data: consorcio }));
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("consulta el ID y muestra todos los datos del consorcio", async () => {
    abrirDetalle("/consorcios/1?nombre=rivadavia&page=2&limit=5");

    expect(await screen.findByRole("heading", { name: "Detalle de consorcio" })).toBeVisible();
    expect(await screen.findByText(consorcio.nombre)).toBeVisible();
    expect(screen.getByText(consorcio.calle)).toBeVisible();
    expect(screen.getByText(String(consorcio.numero))).toBeVisible();
    expect(screen.getByText(consorcio.ciudad)).toBeVisible();
    expect(httpMock).toHaveBeenCalledTimes(1);
    expect(new URL(String(httpMock.mock.calls[0][0]), window.location.origin).pathname)
      .toBe("/api/consorcios/1");
    expect(httpMock.mock.calls[0][1]?.method).toBe("GET");
    expect(screen.getByRole("link", { name: "Editar consorcio" })).toHaveAttribute(
      "href",
      "/consorcios/1/editar?nombre=rivadavia&page=2&limit=5",
    );
    expect(screen.getByRole("link", { name: "Volver al listado" })).toHaveAttribute(
      "href",
      "/consorcios?nombre=rivadavia&page=2&limit=5",
    );
  });

  it.each([
    { operacion: "alta", mensaje: "Consorcio creado correctamente." },
    { operacion: "edicion", mensaje: "Consorcio actualizado correctamente." },
  ])("confirma la $operacion tras guardar el consorcio", async ({ operacion, mensaje }) => {
    abrirDetalle("/consorcios/1", { consorcioGuardado: { id: 1, operacion } });

    expect(await screen.findByText(mensaje)).toHaveAttribute("role", "status");
    expect(await screen.findByText(consorcio.nombre)).toBeVisible();
  });

  it("no muestra confirmación si el ID guardado no coincide con el detalle", async () => {
    abrirDetalle("/consorcios/1", {
      consorcioGuardado: { id: 2, operacion: "alta" },
    });

    expect(await screen.findByText(consorcio.nombre)).toBeVisible();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("no consulta la API para un ID inválido", async () => {
    abrirDetalle("/consorcios/abc");

    expect(await screen.findByRole("alert")).toHaveTextContent(/id de consorcio inválido/i);
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("muestra un mensaje cuando el consorcio no existe", async () => {
    httpMock.mockResolvedValueOnce(Response.json(
      { success: false, error: { code: "NOT_FOUND", message: "Consorcio no encontrado" } },
      { status: 404 },
    ));

    abrirDetalle("/consorcios/999");

    expect(await screen.findByRole("alert")).toHaveTextContent(/consorcio no encontrado/i);
  });

  it("muestra un error recuperable cuando falla la consulta", async () => {
    httpMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    abrirDetalle();

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudo cargar el consorcio/i);
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeVisible();
  });
});
