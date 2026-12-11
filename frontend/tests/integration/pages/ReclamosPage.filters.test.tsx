import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const reclamoA = {
  id: 7,
  titulo: "Filtración en techo",
  descripcion: "Humedad en el living",
  estado: "Abierto",
  fecha_creacion: "2026-10-15T12:00:00.000Z",
  consorcio_id: 1,
  unidad_funcional_id: 2,
  tipo_reclamo: "Mantenimiento",
};

const reclamoB = {
  id: 12,
  titulo: "Ruidos molestos",
  descripcion: "Música alta después de las 23 hs",
  estado: "En Tramite Admin",
  fecha_creacion: "2026-10-20T12:00:00.000Z",
  consorcio_id: 1,
  unidad_funcional_id: 3,
  tipo_reclamo: "Convivencia",
};

const httpMock = vi.fn<PeticionHttpSimulada>();

function respuestaListado(data = [reclamoA, reclamoB]) {
  return Response.json({
    success: true,
    data: {
      data,
      meta: { page: 1, limit: 10, total: data.length, totalPages: data.length ? 1 : 0 },
    },
  });
}

function ultimaConsulta() {
  const ultima = httpMock.mock.calls[httpMock.mock.calls.length - 1];
  return new URL(String(ultima[0]), window.location.origin).searchParams;
}

async function abrirListado(ruta = "/reclamos") {
  window.history.replaceState(null, "", ruta);
  render(<App />);
  return screen.findByRole("table", { name: "Reclamos" });
}

describe("Búsqueda y filtro de Reclamos", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockImplementation(async () => respuestaListado());
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("presenta controles accesibles para buscar y filtrar reclamos", async () => {
    await abrirListado();

    const form = screen.getByRole("form", { name: "Buscar reclamos" });
    expect(within(form).getByRole("textbox", { name: "Título" })).toHaveValue("");
    expect(within(form).getByRole("combobox", { name: "Estado" })).toHaveValue("");
    expect(within(form).getByRole("combobox", { name: "Tipo de reclamo" })).toHaveValue("");
    expect(within(form).getByRole("spinbutton", { name: "Unidad funcional" })).toHaveDisplayValue("");
    expect(within(form).getByLabelText("Fecha desde")).toHaveValue("");
    expect(within(form).getByLabelText("Fecha hasta")).toHaveValue("");
    expect(within(form).getByRole("button", { name: /^Buscar$/ })).toBeVisible();
    expect(within(form).getByRole("button", { name: "Limpiar filtros" })).toBeVisible();
  });

  it("permite escribir o seleccionar un borrador sin consultar ni cambiar la URL hasta buscar", async () => {
    const user = userEvent.setup();
    await abrirListado();

    await user.type(screen.getByRole("textbox", { name: "Título" }), "Filtración");
    await user.selectOptions(screen.getByRole("combobox", { name: "Estado" }), "Abierto");
    await user.selectOptions(screen.getByRole("combobox", { name: "Tipo de reclamo" }), "Mantenimiento");
    await user.type(screen.getByRole("spinbutton", { name: "Unidad funcional" }), "2");

    expect(httpMock).toHaveBeenCalledTimes(1);
    expect(window.location.search).toBe("");
  });

  it("aplica todos los filtros, quita espacios externos, reinicia la página y conserva el límite", async () => {
    const user = userEvent.setup();
    await abrirListado("/reclamos?page=3&limit=2");
    httpMock.mockImplementation(async () => respuestaListado([reclamoA]));

    await user.type(screen.getByRole("textbox", { name: "Título" }), " Filtración ");
    await user.selectOptions(screen.getByRole("combobox", { name: "Estado" }), "Abierto");
    await user.selectOptions(screen.getByRole("combobox", { name: "Tipo de reclamo" }), "Mantenimiento");
    await user.type(screen.getByRole("spinbutton", { name: "Unidad funcional" }), "2");
    await user.type(screen.getByLabelText("Fecha desde"), "2026-10-01");
    await user.type(screen.getByLabelText("Fecha hasta"), "2026-10-31");
    await user.click(screen.getByRole("button", { name: /^Buscar$/ }));

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));
    const url = new URLSearchParams(window.location.search);
    for (const params of [url, ultimaConsulta()]) {
      expect(params.get("titulo")).toBe("Filtración");
      expect(params.get("estado")).toBe("Abierto");
      expect(params.get("tipo_reclamo")).toBe("Mantenimiento");
      expect(params.get("unidad_funcional_id")).toBe("2");
      expect(params.get("fecha_desde")).toBe("2026-10-01");
      expect(params.get("fecha_hasta")).toBe("2026-10-31");
      expect(params.get("page")).toBe("1");
      expect(params.get("limit")).toBe("2");
    }

    const table = await screen.findByRole("table", { name: "Reclamos" });
    expect(within(table).getByRole("link", { name: "Filtración en techo" })).toBeVisible();
    expect(within(table).queryByRole("link", { name: "Ruidos molestos" })).not.toBeInTheDocument();
  });

  it("limpia los filtros y sus campos, vuelve a la página 1 y conserva el límite", async () => {
    const user = userEvent.setup();
    await abrirListado(
      "/reclamos?titulo=Filtraci%C3%B3n&estado=Abierto&tipo_reclamo=Mantenimiento&unidad_funcional_id=2&fecha_desde=2026-10-01&fecha_hasta=2026-10-31&page=3&limit=2"
    );

    await user.click(screen.getByRole("button", { name: "Limpiar filtros" }));

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));
    expect(screen.getByRole("textbox", { name: "Título" })).toHaveValue("");
    expect(screen.getByRole("combobox", { name: "Estado" })).toHaveValue("");
    expect(screen.getByRole("combobox", { name: "Tipo de reclamo" })).toHaveValue("");
    expect(screen.getByRole("spinbutton", { name: "Unidad funcional" })).toHaveDisplayValue("");
    expect(screen.getByLabelText("Fecha desde")).toHaveValue("");
    expect(screen.getByLabelText("Fecha hasta")).toHaveValue("");

    for (const params of [new URLSearchParams(window.location.search), ultimaConsulta()]) {
      expect(params.has("titulo")).toBe(false);
      expect(params.has("estado")).toBe(false);
      expect(params.has("tipo_reclamo")).toBe(false);
      expect(params.has("unidad_funcional_id")).toBe(false);
      expect(params.has("fecha_desde")).toBe(false);
      expect(params.has("fecha_hasta")).toBe(false);
      expect(params.get("page")).toBe("1");
      expect(params.get("limit")).toBe("2");
    }
  });

  it("recupera los filtros y la consulta HTTP al abrir directamente una URL", async () => {
    await abrirListado(
      "/reclamos?titulo=Filtraci%C3%B3n&estado=Abierto&tipo_reclamo=Mantenimiento&unidad_funcional_id=2&fecha_desde=2026-10-01&fecha_hasta=2026-10-31&page=2&limit=2"
    );

    expect(screen.getByRole("textbox", { name: "Título" })).toHaveValue("Filtración");
    expect(screen.getByRole("combobox", { name: "Estado" })).toHaveValue("Abierto");
    expect(screen.getByRole("combobox", { name: "Tipo de reclamo" })).toHaveValue("Mantenimiento");
    expect(screen.getByRole("spinbutton", { name: "Unidad funcional" })).toHaveValue(2);
    expect(screen.getByLabelText("Fecha desde")).toHaveValue("2026-10-01");
    expect(screen.getByLabelText("Fecha hasta")).toHaveValue("2026-10-31");

    expect(ultimaConsulta().get("titulo")).toBe("Filtración");
    expect(ultimaConsulta().get("estado")).toBe("Abierto");
    expect(ultimaConsulta().get("tipo_reclamo")).toBe("Mantenimiento");
    expect(ultimaConsulta().get("unidad_funcional_id")).toBe("2");
    expect(ultimaConsulta().get("fecha_desde")).toBe("2026-10-01");
    expect(ultimaConsulta().get("fecha_hasta")).toBe("2026-10-31");
    expect(ultimaConsulta().get("page")).toBe("2");
    expect(ultimaConsulta().get("limit")).toBe("2");
  });

  it("restaura los campos y vuelve a consultar al retroceder en el historial", async () => {
    const user = userEvent.setup();
    await abrirListado("/reclamos?titulo=Filtraci%C3%B3n&estado=Abierto&page=1&limit=2");

    const titulo = screen.getByRole("textbox", { name: "Título" });
    await user.clear(titulo);
    await user.type(titulo, "Ruidos");
    await user.selectOptions(screen.getByRole("combobox", { name: "Estado" }), "En Tramite Admin");
    await user.click(screen.getByRole("button", { name: /^Buscar$/ }));
    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));

    act(() => window.history.back());

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(3));
    expect(new URLSearchParams(window.location.search).get("titulo")).toBe("Filtración");
    expect(screen.getByRole("textbox", { name: "Título" })).toHaveValue("Filtración");
    expect(screen.getByRole("combobox", { name: "Estado" })).toHaveValue("Abierto");
    expect(ultimaConsulta().get("titulo")).toBe("Filtración");
    expect(ultimaConsulta().get("estado")).toBe("Abierto");
  });

  it.each(["0", "-1", "1.5"])("impide buscar con el ID de unidad funcional inválido %s", async (valor) => {
    const user = userEvent.setup();
    await abrirListado();
    const unidad = screen.getByRole("spinbutton", { name: "Unidad funcional" });

    await user.type(unidad, valor);
    await user.click(screen.getByRole("button", { name: /^Buscar$/ }));

    expect(unidad).toBeInvalid();
    expect(httpMock).toHaveBeenCalledTimes(1);
    expect(window.location.search).toBe("");
  });

  it("cancela la búsqueda anterior e ignora su respuesta si llega después de la más reciente", async () => {
    const user = userEvent.setup();
    let resolverAnterior!: (response: Response) => void;
    let resolverActual!: (response: Response) => void;
    httpMock
      .mockResolvedValueOnce(respuestaListado())
      .mockReturnValueOnce(new Promise<Response>((resolve) => { resolverAnterior = resolve; }))
      .mockReturnValueOnce(new Promise<Response>((resolve) => { resolverActual = resolve; }));
    await abrirListado();

    const titulo = screen.getByRole("textbox", { name: "Título" });
    await user.type(titulo, "Filtración");
    await user.click(screen.getByRole("button", { name: /^Buscar$/ }));
    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));
    const signalAnterior = httpMock.mock.calls[1][1]?.signal;

    await user.clear(screen.getByRole("textbox", { name: "Título" }));
    await user.type(screen.getByRole("textbox", { name: "Título" }), "Ruidos");
    await user.click(screen.getByRole("button", { name: /^Buscar$/ }));
    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(3));
    expect(signalAnterior?.aborted).toBe(true);

    await act(async () => resolverActual(respuestaListado([reclamoB])));
    expect(await screen.findByRole("link", { name: "Ruidos molestos" })).toBeVisible();
    await act(async () => resolverAnterior(respuestaListado([reclamoA])));

    expect(screen.getByRole("link", { name: "Ruidos molestos" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "Filtración en techo" })).not.toBeInTheDocument();
    expect(new URLSearchParams(window.location.search).get("titulo")).toBe("Ruidos");
  });
});
