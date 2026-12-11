import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";
import type { Reclamo } from "../../../src/types/reclamo.types";

const reclamoBase: Reclamo = {
  id: 7,
  titulo: "Filtración en techo",
  descripcion: "Humedad en el living",
  estado: "Abierto",
  fecha_creacion: "2026-10-15T12:00:00.000Z",
  consorcio_id: 1,
  unidad_funcional_id: 2,
  tipo_reclamo: "Mantenimiento",
};

const consulta = "?estado=Abierto&page=1&limit=10";
const httpMock = vi.fn<PeticionHttpSimulada>();

function abrirEdicion(ruta = `/reclamos/7/editar${consulta}`) {
  window.history.replaceState(null, "", ruta);
  render(<App />);
}

describe("Formulario de edición de Reclamo", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockImplementation(async () =>
      Response.json({ success: true, data: reclamoBase })
    );
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("precarga los campos mediante GET /reclamos/:id", async () => {
    abrirEdicion();

    const titulo = await screen.findByRole("textbox", { name: "Título" });
    
    expect(titulo).toHaveValue(reclamoBase.titulo);
    expect(
      await screen.findByRole("heading", { name: "Editar reclamo", level: 1 })
    ).toBeVisible();
    expect(screen.getByRole("textbox", { name: "Descripción" })).toHaveValue(
      reclamoBase.descripcion
    );
    expect(screen.getByRole("combobox", { name: "Estado" })).toHaveValue(reclamoBase.estado);
    expect(screen.getByRole("combobox", { name: "Tipo de reclamo" })).toHaveValue(
      reclamoBase.tipo_reclamo
    );
    expect(screen.getByRole("spinbutton", { name: /Unidad funcional/ })).toHaveValue(
      reclamoBase.unidad_funcional_id
    );
    
    expect(httpMock).toHaveBeenCalledTimes(1);
    expect(String(httpMock.mock.calls[0][0])).toBe("/api/reclamos/7");
  });

  it("actualiza un reclamo mediante PATCH y muestra la confirmación", async () => {
    const user = userEvent.setup();
    abrirEdicion();

    const titulo = await screen.findByRole("textbox", { name: "Título" });

    await user.clear(titulo);
    await user.type(titulo, "Filtración reparada parcialmente");

    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(
      await screen.findByText("El reclamo se actualizó correctamente.")
    ).toBeVisible();

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));

    const [url, opciones] = httpMock.mock.calls[1];

    expect(url).toBe("/api/reclamos/7");
    expect(opciones?.method).toBe("PATCH");

    expect(JSON.parse(opciones?.body as string)).toEqual({
      titulo: "Filtración reparada parcialmente",
      descripcion: reclamoBase.descripcion,
      estado: reclamoBase.estado,
      consorcio_id: 1,
  unidad_funcional_id: reclamoBase.unidad_funcional_id,
      tipo_reclamo: reclamoBase.tipo_reclamo,
    });
  });

  it("descarta el borrador y vuelve al detalle conservando la consulta al cancelar", async () => {
    const user = userEvent.setup();
    abrirEdicion();

    const titulo = await screen.findByRole("textbox", { name: "Título" });
    await user.clear(titulo);
    await user.type(titulo, "Cambio descartado");
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(
      await screen.findByRole("heading", { name: "Detalle de reclamo", level: 1 })
    ).toBeVisible();
    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));
    expect(window.location.pathname).toBe("/reclamos/7");
    expect(window.location.search).toBe(consulta);
  });

  it("muestra error recuperable si falla la carga inicial del reclamo", async () => {
    httpMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    abrirEdicion();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /no se pudo cargar el reclamo/i
    );
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeVisible();
  });
});

