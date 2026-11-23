import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../test/mock-http-client";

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

  it("comienza vacío y muestra el aviso de guardado pendiente sin realizar peticiones", () => {
    abrirAlta();

    expect(screen.getByRole("heading", { name: "Nuevo reclamo", level: 1 })).toBeVisible();
    expect(screen.getByRole("textbox", { name: "Título" })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: "Descripción" })).toHaveValue("");
    expect(screen.getByRole("spinbutton", { name: "Unidad funcional" })).toHaveDisplayValue("");
    expect(screen.getByRole("note")).toHaveTextContent(/guardado pendiente/i);
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("informa que el borrador no es válido si faltan campos y aclara que no se guardaron cambios", async () => {
    const user = userEvent.setup();
    abrirAlta();

    await user.click(screen.getByRole("button", { name: "Validar borrador" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /borrador no es válido.*no se guardaron cambios/i
    );
    expect(httpMock).not.toHaveBeenCalled();
    expect(window.location.pathname).toBe("/reclamos/nuevo");
  });

  it("valida un borrador completo sin enviar POST ni confirmar guardado", async () => {
    const user = userEvent.setup();
    abrirAlta();

    await user.type(screen.getByRole("textbox", { name: "Título" }), "Pérdida en pasillo");
    await user.type(
      screen.getByRole("textbox", { name: "Descripción" }),
      "Agua acumulada cerca del ascensor"
    );
    await user.selectOptions(screen.getByRole("combobox", { name: "Estado" }), "Abierto");
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Tipo de reclamo" }),
      "Mantenimiento"
    );
    await user.type(screen.getByRole("spinbutton", { name: "Unidad funcional" }), "4");
    await user.click(screen.getByRole("button", { name: "Validar borrador" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      /borrador es válido.*no se guardaron cambios/i
    );
    expect(httpMock).not.toHaveBeenCalled();
    expect(window.location.pathname).toBe("/reclamos/nuevo");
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