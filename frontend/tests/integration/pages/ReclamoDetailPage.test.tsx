import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";
import type { Reclamo } from "../../../src/types/reclamo.types";

const reclamoA: Reclamo = {
  id: 7,
  titulo: "Filtración en techo",
  descripcion: "Humedad en el living",
  estado: "Abierto",
  fecha_creacion: "2026-10-15T12:00:00.000Z",
  consorcio_id: 1,
  consorcio_id: 1,
  unidad_funcional_id: 2,
  tipo_reclamo: "Mantenimiento",
};

const reclamoB: Reclamo = {
  id: 12,
  titulo: "Ruidos molestos",
  descripcion: "Música alta después de las 23 hs",
  estado: "En Tramite Admin",
  fecha_creacion: "2026-10-20T12:00:00.000Z",
  consorcio_id: 1,
  consorcio_id: 1,
  unidad_funcional_id: 3,
  tipo_reclamo: "Convivencia",
};

const consulta = "?estado=Abierto&unidad_funcional_id=2&page=2&limit=2";
const httpMock = vi.fn<PeticionHttpSimulada>();

function respuestaDetalle(reclamo = reclamoA) {
  return Response.json({ success: true, data: reclamo });
}

function respuestaError(status: number, code: string, message: string) {
  return Response.json({ success: false, error: { code, message } }, { status });
}

function abrirDetalle(ruta = "/reclamos/7") {
  window.history.replaceState(null, "", ruta);
  render(<App />);
}

function comprobarDatos(reclamo: Reclamo) {
  const main = within(screen.getByRole("main"));
  for (const etiqueta of [
    "ID",
    "Título",
    "Estado",
    "Tipo de reclamo",
    "Unidad funcional",
    "Fecha de creación",
    "Descripción",
  ]) {
    expect(main.getByText(etiqueta, { exact: true })).toBeVisible();
  }
  for (const valor of [
    String(reclamo.id),
    reclamo.titulo,
    reclamo.estado,
    reclamo.tipo_reclamo,
    String(reclamo.unidad_funcional_id),
    reclamo.descripcion,
  ]) {
    expect(main.getByText(valor, { exact: true })).toBeVisible();
  }
}

describe("Detalle de Reclamo", () => {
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
    expect(screen.getByRole("status")).toHaveTextContent(/cargando reclamo/i);
    expect(screen.getByRole("heading", { name: "Detalle de reclamo", level: 1 })).toBeVisible();
    expect(screen.getByRole("link", { name: "Volver al listado" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "Editar reclamo" })).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByText(reclamoA.titulo)).not.toBeInTheDocument();
  });

  it.each([reclamoA, reclamoB])(
    "consulta GET /reclamos/$id y muestra todos los campos recibidos",
    async (reclamo) => {
      httpMock.mockImplementation(async () => respuestaDetalle(reclamo));

      abrirDetalle(`/reclamos/${reclamo.id}${consulta}`);

      await screen.findByText(reclamo.titulo, { exact: true });
      comprobarDatos(reclamo);
      expect(httpMock).toHaveBeenCalledTimes(1);
      expect(String(httpMock.mock.calls[0][0])).toBe(`/api/reclamos/${reclamo.id}`);
      expect(httpMock.mock.calls[0][1]?.method ?? "GET").toBe("GET");
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(window.location.search).toBe(consulta);
    }
  );

  it("distingue un reclamo inexistente y permite volver sin ofrecer edición", async () => {
    httpMock.mockImplementation(async () =>
      respuestaError(404, "NOT_FOUND", "Reclamo no encontrado")
    );

    abrirDetalle(`/reclamos/999${consulta}`);

    expect(await screen.findByRole("alert")).toHaveTextContent(/reclamo no encontrado/i);
    expect(screen.getByRole("link", { name: "Volver al listado" })).toHaveAttribute(
      "href",
      `/reclamos${consulta}`
    );
    expect(screen.queryByRole("link", { name: "Editar reclamo" })).not.toBeInTheDocument();
    expect(screen.queryByText(reclamoA.titulo)).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("muestra un error recuperable cuando la API responde con un fallo HTTP", async () => {
    httpMock.mockImplementation(async () =>
      respuestaError(500, "INTERNAL_SERVER_ERROR", "Error interno del servidor")
    );

    abrirDetalle();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /no se pudo cargar el reclamo/i
    );
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "Editar reclamo" })).not.toBeInTheDocument();
    expect(screen.queryByText(/reclamo no encontrado/i)).not.toBeInTheDocument();
  });

  it.each([
    { caso: "nula", data: null },
    { caso: "de otro reclamo", data: reclamoB },
  ])(
    "muestra un error recuperable ante una respuesta de detalle $caso",
    async ({ data }) => {
      httpMock.mockResolvedValueOnce(Response.json({ success: true, data }));

      abrirDetalle();

      expect(await screen.findByRole("alert")).toHaveTextContent(
        /no se pudo cargar el reclamo/i
      );
      expect(screen.getByRole("button", { name: "Reintentar" })).toBeVisible();
      expect(
        screen.queryByRole("region", { name: "Datos del reclamo" })
      ).not.toBeInTheDocument();
      expect(screen.queryByRole("link", { name: "Editar reclamo" })).not.toBeInTheDocument();
    }
  );

  it("muestra un error recuperable en español cuando falla la conexión", async () => {
    httpMock.mockRejectedValue(new TypeError("Failed to fetch"));

    abrirDetalle();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /no se pudo cargar el reclamo/i
    );
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeVisible();
    expect(
      screen.queryByText(/failed to fetch|reclamo no encontrado/i)
    ).not.toBeInTheDocument();
  });

  it("reintenta el mismo ID y reemplaza el error por los datos cuando la consulta funciona", async () => {
    const user = userEvent.setup();
    httpMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    abrirDetalle();

    await screen.findByRole("alert");
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    await screen.findByText(reclamoA.titulo, { exact: true });
    comprobarDatos(reclamoA);
    expect(httpMock).toHaveBeenCalledTimes(2);
    expect(httpMock.mock.calls.map(([url]) => String(url))).toEqual([
      "/api/reclamos/7",
      "/api/reclamos/7",
    ]);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
  });

  it.each(["abc", "0", "-1", "1.5", "9007199254740992"])(
    "rechaza el ID inválido %s sin consultar la API ni ofrecer edición",
    async (id) => {
      abrirDetalle(`/reclamos/${id}${consulta}`);

      expect(await screen.findByRole("alert")).toHaveTextContent(/id de reclamo inválido/i);
      expect(httpMock).not.toHaveBeenCalled();
      expect(screen.getByRole("link", { name: "Volver al listado" })).toHaveAttribute(
        "href",
        `/reclamos${consulta}`
      );
      expect(screen.queryByRole("link", { name: "Editar reclamo" })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
    }
  );

  it("regresa al listado conservando filtros y paginación en la URL y la consulta HTTP", async () => {
    const user = userEvent.setup();
    httpMock.mockImplementation(async (input) => {
      const url = new URL(String(input), window.location.origin);
      if (url.pathname === "/api/reclamos/7") return respuestaDetalle();
      if (url.pathname === "/api/reclamos") {
        return Response.json({
          success: true,
          data: { data: [], meta: { page: 2, limit: 2, total: 0, totalPages: 0 } },
        });
      }
      throw new Error(`Petición no prevista: ${url.href}`);
    });
    abrirDetalle(`/reclamos/7${consulta}`);
    await screen.findByText(reclamoA.titulo, { exact: true });

    await user.click(screen.getByRole("link", { name: "Volver al listado" }));

    expect(await screen.findByRole("table", { name: "Reclamos" })).toBeVisible();
    expect(window.location.pathname).toBe("/reclamos");
    expect(window.location.search).toBe(consulta);
    expect(httpMock).toHaveBeenCalledTimes(2);
    const url = new URL(String(httpMock.mock.calls[1][0]), window.location.origin);
    expect(url.pathname).toBe("/api/reclamos");
    expect(Object.fromEntries(url.searchParams)).toEqual(
      Object.fromEntries(new URLSearchParams(consulta))
    );
  });

  it("abre la edición del reclamo cargado conservando la consulta del listado", async () => {
    const user = userEvent.setup();
    abrirDetalle(`/reclamos/7${consulta}`);
    await screen.findByText(reclamoA.titulo, { exact: true });
    const link = screen.getByRole("link", { name: "Editar reclamo" });
    expect(link).toHaveAttribute("href", `/reclamos/7/editar${consulta}`);

    await user.click(link);

    expect(screen.getByRole("heading", { name: "Editar reclamo", level: 1 })).toBeVisible();
    expect(window.location.pathname).toBe("/reclamos/7/editar");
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

    window.history.replaceState(null, "", `/reclamos/7${consulta}`);
    window.history.pushState(null, "", `/reclamos/12${consulta}`);
    render(<App />);
    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    const signalAnterior = httpMock.mock.calls[0][1]?.signal;

    act(() => window.history.back());

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));
    expect(window.location.pathname).toBe("/reclamos/7");
    expect(signalAnterior?.aborted).toBe(true);
    expect(
      httpMock.mock.calls.map(([url]) => new URL(String(url), window.location.origin).pathname)
    ).toEqual(["/api/reclamos/12", "/api/reclamos/7"]);

    await act(async () => resolverActual(respuestaDetalle(reclamoA)));
    expect(await screen.findByText(reclamoA.titulo, { exact: true })).toBeVisible();

    await act(async () => resolverAnterior(respuestaDetalle(reclamoB)));

    comprobarDatos(reclamoA);
    expect(screen.queryByText(reclamoB.titulo)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Editar reclamo" })).toHaveAttribute(
      "href",
      `/reclamos/7/editar${consulta}`
    );
    expect(window.location.search).toBe(consulta);
  });
});

