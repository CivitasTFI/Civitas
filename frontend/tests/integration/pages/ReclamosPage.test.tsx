import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const pagina = {
  data: [
    {
      id: 7,
      titulo: "Filtración en techo",
      descripcion: "Humedad en el living",
      estado: "Abierto",
      fecha_creacion: "2026-10-15T12:00:00.000Z",
      consorcio_id: 1,
      unidad_funcional_id: 2,
      tipo_reclamo: "Mantenimiento",
    },
    {
      id: 12,
      titulo: "Ruidos molestos",
      descripcion: "Música alta después de las 23 hs",
      estado: "En Tramite Admin",
      fecha_creacion: "2026-10-20T12:00:00.000Z",
      consorcio_id: 1,
      unidad_funcional_id: 3,
      tipo_reclamo: "Convivencia",
    },
  ],
  meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
};

const httpMock = vi.fn<PeticionHttpSimulada>();

describe("Listado de Reclamos", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/reclamos");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockResolvedValue(Response.json({ success: true, data: pagina }));
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("inicia la consulta y muestra la carga sin anunciar un listado vacío", async () => {
    httpMock.mockReturnValue(new Promise<Response>(() => {}));

    render(<App />);

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("status")).toHaveTextContent(/cargando reclamos/i);
    expect(screen.queryByText(/no hay reclamos para mostrar/i)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Reclamos", level: 1 })).toBeVisible();
  });

  it("consume GET /reclamos y muestra los campos recibidos en una tabla accesible", async () => {
    render(<App />);

    const table = await screen.findByRole("table", { name: "Reclamos" });

    expect(httpMock).toHaveBeenCalledTimes(1);
    expect(new URL(String(httpMock.mock.calls[0][0]), window.location.origin).pathname).toBe(
      "/api/reclamos"
    );
    expect(httpMock.mock.calls[0][1]?.method ?? "GET").toBe("GET");

    for (const nombre of [
      "ID",
      "Título",
      "Estado",
      "Tipo",
      "Unidad funcional",
      "Fecha de creación",
    ]) {
      expect(within(table).getByRole("columnheader", { name: nombre })).toBeVisible();
    }

    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(3);

    for (const [index, reclamo] of pagina.data.entries()) {
      const row = within(rows[index + 1]);
      expect(row.getByRole("cell", { name: String(reclamo.id) })).toBeVisible();
      expect(row.getByRole("cell", { name: reclamo.titulo })).toBeVisible();
      expect(row.getByRole("cell", { name: reclamo.estado })).toBeVisible();
      expect(row.getByRole("cell", { name: reclamo.tipo_reclamo })).toBeVisible();
      expect(row.getByRole("cell", { name: String(reclamo.unidad_funcional_id) })).toBeVisible();
      expect(
        row.getByRole("cell", {
          name: new Date(reclamo.fecha_creacion).toLocaleDateString("es-AR"),
        })
      ).toBeVisible();
    }

    expect(screen.queryByText(/cargando reclamos/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("muestra un mensaje de listado vacío cuando la API no devuelve registros", async () => {
    httpMock.mockResolvedValue(
      Response.json({
        success: true,
        data: { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } },
      })
    );

    render(<App />);

    expect(await screen.findByText(/no hay reclamos para mostrar/i)).toBeVisible();
    const table = screen.getByRole("table", { name: "Reclamos" });
    expect(within(table).getAllByRole("row")).toHaveLength(1);
    expect(screen.queryByText(/cargando reclamos/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("muestra un error y ofrece reintentar cuando la API responde con un fallo HTTP", async () => {
    httpMock.mockResolvedValue(
      Response.json(
        {
          success: false,
          error: { code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor" },
        },
        { status: 500 }
      )
    );

    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudieron cargar los reclamos/i);
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeVisible();
    expect(screen.queryByText(/no hay reclamos para mostrar/i)).not.toBeInTheDocument();
  });

  it("muestra un error recuperable cuando falla la conexión", async () => {
    httpMock.mockRejectedValue(new TypeError("Failed to fetch"));

    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudieron cargar los reclamos/i);
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeVisible();
    expect(screen.queryByText(/failed to fetch/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/no hay reclamos para mostrar/i)).not.toBeInTheDocument();
  });

  it("vuelve a consultar y reemplaza el error por la tabla cuando el reintento funciona", async () => {
    const user = userEvent.setup();
    httpMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    render(<App />);

    await screen.findByRole("alert");
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    const table = await screen.findByRole("table", { name: "Reclamos" });
    expect(within(table).getByRole("cell", { name: "Filtración en techo" })).toBeVisible();
    expect(httpMock).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByText(/cargando reclamos/i)).not.toBeInTheDocument();
  });

  it("permite reintentar si la API devuelve una página incompleta", async () => {
    httpMock.mockResolvedValueOnce(Response.json({ success: true, data: {} }));
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudieron cargar/i);
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("table", { name: "Reclamos" })).toBeVisible();
  });

  it("restablece el límite de paginación al limpiar una URL inválida", async () => {
    window.history.replaceState(null, "", "/reclamos?limit=0");
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudieron cargar/i);
    expect(httpMock).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Limpiar filtros" }));

    expect(await screen.findByRole("table", { name: "Reclamos" })).toBeVisible();
    expect(new URLSearchParams(window.location.search).get("limit")).toBe("10");
  });

  it("mantiene el reclamo cuando se cancela la baja", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const user = userEvent.setup();
    render(<App />);

    const eliminar = await screen.findByRole("button", { name: "Eliminar reclamo Filtración en techo" });
    await user.click(eliminar);

    expect(window.confirm).toHaveBeenCalledWith(expect.stringContaining("Filtración en techo"));
    expect(httpMock).toHaveBeenCalledTimes(1);
    expect(eliminar).toBeVisible();
  });

  it("informa un error de baja y actualiza el listado cuando el reintento funciona", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();
    render(<App />);

    const eliminar = await screen.findByRole("button", { name: "Eliminar reclamo Filtración en techo" });
    httpMock
      .mockResolvedValueOnce(Response.json({
        success: false,
        error: { code: "INTERNAL_SERVER_ERROR", message: "Error al eliminar" },
      }, { status: 500 }))
      .mockResolvedValueOnce(Response.json({ success: true, data: pagina.data[0] }))
      .mockResolvedValueOnce(Response.json({
        success: true,
        data: { data: [pagina.data[1]], meta: { ...pagina.meta, total: 1 } },
      }));

    await user.click(eliminar);
    expect(await screen.findByRole("alert")).toHaveTextContent("Error al eliminar");
    expect(eliminar).toBeEnabled();

    await user.click(eliminar);
    const table = await screen.findByRole("table", { name: "Reclamos" });
    expect(within(table).queryByRole("link", { name: "Filtración en techo" })).not.toBeInTheDocument();
    expect(within(table).getByRole("link", { name: "Ruidos molestos" })).toBeVisible();
    expect(httpMock.mock.calls.slice(1).map(([, opciones]) => opciones?.method))
      .toEqual(["DELETE", "DELETE", "GET"]);
  });

  it("permite abrir el detalle de un reclamo conservando la consulta del listado", async () => {
    const user = userEvent.setup();
    const consulta = "?titulo=Filtraci%C3%B3n&estado=Abierto&page=1&limit=10";
    window.history.replaceState(null, "", `/reclamos${consulta}`);

    render(<App />);

    const table = await screen.findByRole("table", { name: "Reclamos" });
    const link = within(table).getByRole("link", { name: "Filtración en techo" });
    expect(link).toHaveAttribute("href", `/reclamos/7${consulta}`);
    httpMock.mockResolvedValueOnce(Response.json({ success: true, data: pagina.data[0] }));

    await user.click(link);

    expect(window.location.pathname).toBe("/reclamos/7");
    expect(window.location.search).toBe(consulta);
    expect(screen.getByRole("heading", { name: "Detalle de reclamo", level: 1 })).toBeVisible();
    expect(await screen.findByText("Filtración en techo", { exact: true })).toBeVisible();
  });

  it("cancela la consulta pendiente al abandonar el listado", async () => {
    const user = userEvent.setup();
    httpMock.mockReturnValue(new Promise<Response>(() => {}));

    render(<App />);

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    const signal = httpMock.mock.calls[0][1]?.signal;
    expect(signal?.aborted).toBe(false);

    await user.click(
      within(screen.getByRole("main")).getByRole("link", {
        name: "Nuevo Reclamo",
      })
    );

    expect(screen.getByRole("heading", { name: "Nuevo reclamo", level: 1 })).toBeVisible();
    expect(signal?.aborted).toBe(true);
  });
});
