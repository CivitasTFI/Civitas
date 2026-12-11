import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";
import type { UnidadFuncional } from "../../../src/types/unidad-funcional.types";

const unidadB = { id: 7, piso_dpto: "4° B", consorcio_id: 2 };
const unidadC = { id: 12, piso_dpto: "PB C", consorcio_id: 3 };
const consulta = "?piso_dpto=B&consorcio_id=2&page=2&limit=2&sortBy=id&order=desc";
const httpMock = vi.fn<PeticionHttpSimulada>();

function respuestaDetalle(unidad = unidadB) {
  return Response.json({ success: true, data: unidad });
}

function respuestaError(status: number, code: string, message: string) {
  return Response.json({ success: false, error: { code, message } }, { status });
}

function abrirDetalle(ruta = "/unidades/7") {
  window.history.replaceState(null, "", ruta);
  render(<App />);
}

function comprobarDatos(unidad: UnidadFuncional) {
  const main = within(screen.getByRole("main"));
  for (const etiqueta of ["ID", "Piso y departamento", "Consorcio"]) {
    expect(main.getByText(etiqueta, { exact: true })).toBeVisible();
  }
  for (const valor of [String(unidad.id), unidad.piso_dpto, String(unidad.consorcio_id)]) {
    expect(main.getByText(valor, { exact: true })).toBeVisible();
  }
}

describe("Detalle de Unidad Funcional", () => {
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

  it("muestra la carga sin datos ni edición mientras la consulta está pendiente", async () => {
    httpMock.mockReturnValue(new Promise<Response>(() => {}));

    abrirDetalle();

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("status")).toHaveTextContent(/cargando unidad/i);
    expect(screen.getByRole("heading", { name: "Detalle de unidad funcional", level: 1 })).toBeVisible();
    expect(screen.getByRole("link", { name: "Volver al listado" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "Editar unidad" })).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByText(unidadB.piso_dpto)).not.toBeInTheDocument();
  });

  it.each([unidadB, unidadC])("consulta GET /unidades/$id y muestra todos los campos recibidos", async (unidad) => {
    httpMock.mockImplementation(async () => respuestaDetalle(unidad));

    abrirDetalle(`/unidades/${unidad.id}${consulta}`);

    await screen.findByText(unidad.piso_dpto, { exact: true });
    comprobarDatos(unidad);
    expect(httpMock).toHaveBeenCalledTimes(1);
    expect(String(httpMock.mock.calls[0][0])).toBe(`/api/unidades/${unidad.id}`);
    expect(httpMock.mock.calls[0][1]?.method ?? "GET").toBe("GET");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(window.location.search).toBe(consulta);
  });

  it("distingue una unidad inexistente y permite volver sin ofrecer edición", async () => {
    httpMock.mockImplementation(async () => respuestaError(404, "NOT_FOUND", "Unidad funcional no encontrada"));

    abrirDetalle(`/unidades/999${consulta}`);

    expect(await screen.findByRole("alert")).toHaveTextContent(/unidad funcional no encontrada/i);
    expect(screen.getByRole("link", { name: "Volver al listado" })).toHaveAttribute("href", `/unidades${consulta}`);
    expect(screen.queryByRole("link", { name: "Editar unidad" })).not.toBeInTheDocument();
    expect(screen.queryByText(unidadB.piso_dpto)).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("muestra un error recuperable cuando la API responde con un fallo HTTP", async () => {
    httpMock.mockImplementation(async () => respuestaError(500, "INTERNAL_SERVER_ERROR", "Error interno del servidor"));

    abrirDetalle();

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudo cargar la unidad funcional/i);
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "Editar unidad" })).not.toBeInTheDocument();
    expect(screen.queryByText(/unidad funcional no encontrada/i)).not.toBeInTheDocument();
  });

  it.each([
    { caso: "nula", data: null },
    { caso: "de otra unidad", data: unidadC },
  ])("muestra un error recuperable ante una respuesta de detalle $caso", async ({ data }) => {
    httpMock.mockResolvedValueOnce(Response.json({ success: true, data }));

    abrirDetalle();

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudo cargar la unidad funcional/i);
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeVisible();
    expect(screen.queryByRole("region", { name: "Datos de la unidad funcional" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Editar unidad" })).not.toBeInTheDocument();
  });

  it("muestra un error recuperable en español cuando falla la conexión", async () => {
    httpMock.mockRejectedValue(new TypeError("Failed to fetch"));

    abrirDetalle();

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudo cargar la unidad funcional/i);
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeVisible();
    expect(screen.queryByText(/failed to fetch|unidad funcional no encontrada/i)).not.toBeInTheDocument();
  });

  it("reintenta el mismo ID y reemplaza el error por los datos cuando la consulta funciona", async () => {
    const user = userEvent.setup();
    httpMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    abrirDetalle();

    await screen.findByRole("alert");
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    await screen.findByText(unidadB.piso_dpto, { exact: true });
    comprobarDatos(unidadB);
    expect(httpMock).toHaveBeenCalledTimes(2);
    expect(httpMock.mock.calls.map(([url]) => String(url))).toEqual([
      "/api/unidades/7",
      "/api/unidades/7",
    ]);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
  });

  it.each(["abc", "0", "-1", "1.5", "9007199254740992"])(
    "rechaza el ID inválido %s sin consultar la API ni ofrecer edición",
    async (id) => {
      abrirDetalle(`/unidades/${id}${consulta}`);

      expect(await screen.findByRole("alert")).toHaveTextContent(/id de unidad funcional inválido/i);
      expect(httpMock).not.toHaveBeenCalled();
      expect(screen.getByRole("link", { name: "Volver al listado" })).toHaveAttribute("href", `/unidades${consulta}`);
      expect(screen.queryByRole("link", { name: "Editar unidad" })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
    }
  );

  it("regresa al listado conservando filtros, paginación y ordenamiento en la URL y la consulta HTTP", async () => {
    const user = userEvent.setup();
    httpMock.mockImplementation(async (input) => {
      const url = new URL(String(input), window.location.origin);
      if (url.pathname === "/api/unidades/7") return respuestaDetalle();
      if (url.pathname === "/api/unidades") return Response.json({
        success: true,
        data: { data: [], meta: { page: 2, limit: 2, total: 0, totalPages: 0 } },
      });
      throw new Error(`Petición no prevista: ${url.href}`);
    });
    abrirDetalle(`/unidades/7${consulta}`);
    await screen.findByText(unidadB.piso_dpto, { exact: true });

    await user.click(screen.getByRole("link", { name: "Volver al listado" }));

    expect(await screen.findByRole("table", { name: "Unidades funcionales" })).toBeVisible();
    expect(window.location.pathname).toBe("/unidades");
    expect(window.location.search).toBe(consulta);
    expect(httpMock).toHaveBeenCalledTimes(2);
    const url = new URL(String(httpMock.mock.calls[1][0]), window.location.origin);
    expect(url.pathname).toBe("/api/unidades");
    expect(Object.fromEntries(url.searchParams)).toEqual(Object.fromEntries(new URLSearchParams(consulta)));
  });

  it("abre la edición de la unidad cargada conservando la consulta del listado", async () => {
    const user = userEvent.setup();
    abrirDetalle(`/unidades/7${consulta}`);
    await screen.findByText(unidadB.piso_dpto, { exact: true });
    const link = screen.getByRole("link", { name: "Editar unidad" });
    expect(link).toHaveAttribute("href", `/unidades/7/editar${consulta}`);

    await user.click(link);

    expect(screen.getByRole("heading", { name: "Editar unidad funcional", level: 1 })).toBeVisible();
    expect(window.location.pathname).toBe("/unidades/7/editar");
    expect(window.location.search).toBe(consulta);
  });

  it("cancela la consulta pendiente al abandonar el detalle", async () => {
    const user = userEvent.setup();
    httpMock.mockReturnValue(new Promise<Response>(() => {}));
    abrirDetalle();
    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    const signal = httpMock.mock.calls[0][1]?.signal;
    expect(signal?.aborted).toBe(false);

    await user.click(screen.getByRole("link", { name: "Inicio" }));

    expect(window.location.pathname).toBe("/");
    expect(signal?.aborted).toBe(true);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("carga el nuevo ID al volver en el historial e ignora la respuesta atrasada del ID anterior", async () => {
    let resolverAnterior!: (response: Response) => void;
    let resolverActual!: (response: Response) => void;
    httpMock
      .mockReturnValueOnce(new Promise<Response>((resolve) => { resolverAnterior = resolve; }))
      .mockReturnValueOnce(new Promise<Response>((resolve) => { resolverActual = resolve; }));
    window.history.replaceState(null, "", `/unidades/7${consulta}`);
    window.history.pushState(null, "", `/unidades/12${consulta}`);
    render(<App />);
    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    const signalAnterior = httpMock.mock.calls[0][1]?.signal;

    act(() => window.history.back());

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));
    expect(window.location.pathname).toBe("/unidades/7");
    expect(signalAnterior?.aborted).toBe(true);
    expect(httpMock.mock.calls.map(([url]) => new URL(String(url), window.location.origin).pathname)).toEqual([
      "/api/unidades/12", "/api/unidades/7",
    ]);
    await act(async () => resolverActual(respuestaDetalle(unidadB)));
    expect(await screen.findByText(unidadB.piso_dpto, { exact: true })).toBeVisible();

    await act(async () => resolverAnterior(respuestaDetalle(unidadC)));

    comprobarDatos(unidadB);
    expect(screen.queryByText(unidadC.piso_dpto)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Editar unidad" })).toHaveAttribute("href", `/unidades/7/editar${consulta}`);
    expect(window.location.search).toBe(consulta);
  });
});
