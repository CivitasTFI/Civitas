import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const consulta = "?estado=Abierto&page=1&limit=10";
const httpMock = vi.fn<PeticionHttpSimulada>();

function abrirAlta(ruta = `/reclamos/nuevo${consulta}`) {
  window.history.replaceState(null, "", ruta);
  render(<App />);
}

describe("Formulario de alta de Reclamo", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockImplementation(async () =>
      Response.json({
        success: true,
        data: { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } },
      })
    );
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("comienza vacío y no realiza peticiones hasta enviar el formulario", () => {
    abrirAlta();

    expect(screen.getByRole("heading", { name: "Nuevo reclamo", level: 1 })).toBeVisible();
    expect(screen.getByRole("textbox", { name: "Título" })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: "Descripción" })).toHaveValue("");
    expect(screen.getByRole("combobox", { name: "Estado" })).toHaveValue("");
    expect(screen.getByRole("combobox", { name: "Tipo de reclamo" })).toHaveValue("");
    expect(screen.getByRole("spinbutton", { name: /Unidad funcional/ })).toHaveDisplayValue("");
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("informa que el borrador no es válido si faltan campos y aclara que no se guardaron cambios", async () => {
    const user = userEvent.setup();
    abrirAlta();

    await user.click(screen.getByRole("button", { name: "Crear reclamo" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /borrador no es válido.*no se guardaron cambios/i
    );
    expect(httpMock).not.toHaveBeenCalled();
    expect(window.location.pathname).toBe("/reclamos/nuevo");
  });

  it("conserva el borrador con una respuesta inválida y confirma el alta al reintentar", async () => {
    const user = userEvent.setup();

    const reclamoCreado = {
      id: 10,
      titulo: "Pérdida en pasillo",
      descripcion: "Agua acumulada cerca del ascensor",
      estado: "Abierto",
      fecha_creacion: "2026-11-24T12:00:00.000Z",
      consorcio_id: 1,
      unidad_funcional_id: 4,
      tipo_reclamo: "Mantenimiento",
    };

    httpMock
      .mockResolvedValueOnce(Response.json({ success: true, data: {} }, { status: 201 }))
      .mockResolvedValueOnce(Response.json({ success: true, data: reclamoCreado }, { status: 201 }));

    abrirAlta();

    await user.type(screen.getByRole("textbox", { name: "Título" }), reclamoCreado.titulo);
    await user.type(
      screen.getByRole("textbox", { name: "Descripción" }),
      reclamoCreado.descripcion
    );
    await user.selectOptions(screen.getByRole("combobox", { name: "Estado" }), "Abierto");
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Tipo de reclamo" }),
      "Mantenimiento"
    );
    await user.type(screen.getByRole("spinbutton", { name: "Consorcio" }), "1");
    await user.type(screen.getByRole("spinbutton", { name: /Unidad funcional/ }), "4");

    const crear = screen.getByRole("button", { name: "Crear reclamo" });
    await user.click(crear);
    expect(await screen.findByRole("alert")).toHaveTextContent(/respuesta inválida/i);
    expect(screen.queryByText("El reclamo se creó correctamente.")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Título" })).toHaveValue(reclamoCreado.titulo);

    await user.click(crear);

    expect(
      await screen.findByText("El reclamo se creó correctamente.")
    ).toBeVisible();

    expect(httpMock).toHaveBeenCalledTimes(2);
    expect(httpMock.mock.calls[1][1]?.body).toBe(httpMock.mock.calls[0][1]?.body);

    const [url, opciones] = httpMock.mock.calls[0];

    expect(url).toBe("/api/reclamos");
    expect(opciones?.method).toBe("POST");

    expect(JSON.parse(opciones?.body as string)).toEqual({
      titulo: reclamoCreado.titulo,
      descripcion: reclamoCreado.descripcion,
      estado: "Abierto",
      consorcio_id: 1,
      unidad_funcional_id: 4,
      tipo_reclamo: "Mantenimiento",
    });
  });

  it("descarta el borrador y vuelve al listado conservando la consulta al cancelar", async () => {
    const user = userEvent.setup();
    abrirAlta();

    await user.type(screen.getByRole("textbox", { name: "Título" }), "Borrador a descartar");
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(await screen.findByRole("table", { name: "Reclamos" })).toBeVisible();
    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    expect(window.location.pathname).toBe("/reclamos");
    expect(window.location.search).toBe(consulta);
  });
});
