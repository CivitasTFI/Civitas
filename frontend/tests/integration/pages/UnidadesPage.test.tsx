import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const pagina = {
  data: [
    { id: 7, piso_dpto: "4° B", consorcio_id: 2 },
    { id: 12, piso_dpto: "PB C", consorcio_id: 3 },
  ],
  meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
};

const httpMock = vi.fn<PeticionHttpSimulada>();

describe("Listado de Unidades Funcionales", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/unidades");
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

  it("inicia la consulta y muestra la carga sin anunciar un listado vacío", async () => {
    httpMock.mockReturnValue(new Promise<Response>(() => {}));

    render(<App />);

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("status")).toHaveTextContent(/cargando unidades/i);
    expect(screen.queryByText(/no hay unidades funcionales para mostrar/i)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Unidades funcionales", level: 1 })).toBeVisible();
  });

  it("consume GET /unidades y muestra los campos recibidos en una tabla accesible", async () => {
    render(<App />);

    const table = await screen.findByRole("table", { name: "Unidades funcionales" });

    expect(httpMock).toHaveBeenCalledTimes(1);
    expect(new URL(String(httpMock.mock.calls[0][0]), window.location.origin).pathname).toBe("/api/unidades");
    expect(httpMock.mock.calls[0][1]?.method ?? "GET").toBe("GET");
    for (const nombre of ["ID", "Piso y departamento", "Consorcio"]) {
      expect(within(table).getByRole("columnheader", { name: nombre })).toBeVisible();
    }
    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(3);
    for (const [index, unidad] of pagina.data.entries()) {
      const row = within(rows[index + 1]);
      expect(row.getByRole("cell", { name: String(unidad.id) })).toBeVisible();
      expect(row.getByRole("cell", { name: unidad.piso_dpto })).toBeVisible();
      expect(row.getByRole("cell", { name: String(unidad.consorcio_id) })).toBeVisible();
    }
    expect(screen.queryByText(/cargando unidades/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("muestra un mensaje de listado vacío cuando la API no devuelve registros", async () => {
    httpMock.mockResolvedValue(Response.json({
      success: true,
      data: { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } },
    }));

    render(<App />);

    expect(await screen.findByText(/no hay unidades funcionales para mostrar/i)).toBeVisible();
    const table = screen.getByRole("table", { name: "Unidades funcionales" });
    expect(within(table).getAllByRole("row")).toHaveLength(1);
    expect(screen.queryByText(/cargando unidades/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("muestra un error y ofrece reintentar cuando la API responde con un fallo HTTP", async () => {
    httpMock.mockResolvedValue(Response.json({
      success: false,
      error: { code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor" },
    }, { status: 500 }));

    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudieron cargar las unidades funcionales/i);
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeVisible();
    expect(screen.queryByText(/no hay unidades funcionales para mostrar/i)).not.toBeInTheDocument();
  });

  it("muestra un error recuperable cuando falla la conexión", async () => {
    httpMock.mockRejectedValue(new TypeError("Failed to fetch"));

    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudieron cargar las unidades funcionales/i);
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeVisible();
    expect(screen.queryByText(/failed to fetch/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/no hay unidades funcionales para mostrar/i)).not.toBeInTheDocument();
  });

  it("vuelve a consultar y reemplaza el error por la tabla cuando el reintento funciona", async () => {
    const user = userEvent.setup();
    httpMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    render(<App />);

    await screen.findByRole("alert");
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    const table = await screen.findByRole("table", { name: "Unidades funcionales" });
    expect(within(table).getByRole("cell", { name: "4° B" })).toBeVisible();
    expect(httpMock).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByText(/cargando unidades/i)).not.toBeInTheDocument();
  });

  it("muestra un error recuperable si el listado no contiene un arreglo de unidades", async () => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(Response.json({
      success: true,
      data: { ...pagina, data: null },
    }));

    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudieron cargar las unidades funcionales/i);
    expect(screen.queryByRole("table", { name: "Unidades funcionales" })).not.toBeInTheDocument();
    expect(screen.queryByText(/no hay unidades funcionales para mostrar/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    const table = await screen.findByRole("table", { name: "Unidades funcionales" });
    expect(within(table).getByRole("cell", { name: "4° B" })).toBeVisible();
    expect(httpMock).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("permite abrir el detalle de una unidad conservando la consulta del listado", async () => {
    const user = userEvent.setup();
    const consulta = "?piso_dpto=B&consorcio_id=2&page=1&limit=10";
    window.history.replaceState(null, "", `/unidades${consulta}`);

    render(<App />);

    const table = await screen.findByRole("table", { name: "Unidades funcionales" });
    const link = within(table).getByRole("link", { name: "4° B" });
    expect(link).toHaveAttribute("href", `/unidades/7${consulta}`);
    httpMock.mockResolvedValueOnce(Response.json({ success: true, data: pagina.data[0] }));

    await user.click(link);

    expect(window.location.pathname).toBe("/unidades/7");
    expect(window.location.search).toBe(consulta);
    expect(screen.getByRole("heading", { name: "Detalle de unidad funcional", level: 1 })).toBeVisible();
    expect(await screen.findByText("4° B", { exact: true })).toBeVisible();
  });

  it("cancela la consulta pendiente al abandonar el listado", async () => {
    const user = userEvent.setup();
    httpMock.mockReturnValue(new Promise<Response>(() => {}));

    render(<App />);

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    const signal = httpMock.mock.calls[0][1]?.signal;
    expect(signal?.aborted).toBe(false);

    await user.click(within(screen.getByRole("main")).getByRole("link", {
      name: "Nueva unidad funcional",
    }));

    expect(screen.getByRole("heading", { name: "Nueva unidad funcional", level: 1 })).toBeVisible();
    expect(signal?.aborted).toBe(true);
  });
});
