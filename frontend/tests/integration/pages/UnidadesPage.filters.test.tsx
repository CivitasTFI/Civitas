import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const unidadB = { id: 7, piso_dpto: "4° B", consorcio_id: 2 };
const unidadC = { id: 12, piso_dpto: "PB C", consorcio_id: 3 };
const httpMock = vi.fn<PeticionHttpSimulada>();

function respuestaListado(data = [unidadB, unidadC]) {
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

async function abrirListado(ruta = "/unidades") {
  window.history.replaceState(null, "", ruta);
  render(<App />);
  return screen.findByRole("table", { name: "Unidades funcionales" });
}

describe("Búsqueda y filtro de Unidades Funcionales", () => {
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

  it("presenta controles accesibles para buscar por piso/departamento y filtrar por consorcio", async () => {
    await abrirListado();

    const form = screen.getByRole("form", { name: "Buscar unidades funcionales" });
    expect(within(form).getByRole("textbox", { name: "Piso y departamento" })).toHaveValue("");
    expect(within(form).getByRole("spinbutton", { name: "ID de consorcio" })).toHaveDisplayValue("");
    expect(within(form).getByRole("button", { name: /^Buscar$/ })).toBeVisible();
    expect(within(form).getByRole("button", { name: "Limpiar filtros" })).toBeVisible();
  });

  it("permite escribir un borrador sin consultar ni cambiar la URL hasta buscar", async () => {
    const user = userEvent.setup();
    await abrirListado();

    await user.type(screen.getByRole("textbox", { name: "Piso y departamento" }), "B");
    await user.type(screen.getByRole("spinbutton", { name: "ID de consorcio" }), "2");

    expect(httpMock).toHaveBeenCalledTimes(1);
    expect(window.location.search).toBe("");
  });

  it("aplica ambos filtros, quita espacios externos, reinicia la página y conserva el límite", async () => {
    const user = userEvent.setup();
    await abrirListado("/unidades?page=3&limit=2");
    httpMock.mockImplementation(async () => respuestaListado([unidadB]));

    await user.type(screen.getByRole("textbox", { name: "Piso y departamento" }), " 4° b ");
    await user.type(screen.getByRole("spinbutton", { name: "ID de consorcio" }), "2");
    await user.click(screen.getByRole("button", { name: /^Buscar$/ }));

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));
    const url = new URLSearchParams(window.location.search);
    for (const params of [url, ultimaConsulta()]) {
      expect(params.get("piso_dpto")).toBe("4° b");
      expect(params.get("consorcio_id")).toBe("2");
      expect(params.get("page")).toBe("1");
      expect(params.get("limit")).toBe("2");
    }
    const table = await screen.findByRole("table", { name: "Unidades funcionales" });
    expect(within(table).getByRole("link", { name: "4° B" })).toBeVisible();
    expect(within(table).queryByRole("link", { name: "PB C" })).not.toBeInTheDocument();
  });

  it.each([
    { campo: "piso_dpto", rol: "textbox", etiqueta: "Piso y departamento", valor: "B", ausente: "consorcio_id" },
    { campo: "consorcio_id", rol: "spinbutton", etiqueta: "ID de consorcio", valor: "2", ausente: "piso_dpto" },
  ] as const)("permite aplicar $campo sin exigir el otro filtro", async ({ campo, rol, etiqueta, valor, ausente }) => {
    const user = userEvent.setup();
    await abrirListado();

    await user.type(screen.getByRole(rol, { name: etiqueta }), valor);
    await user.click(screen.getByRole("button", { name: /^Buscar$/ }));

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));
    expect(ultimaConsulta().get(campo)).toBe(valor);
    expect(ultimaConsulta().has(ausente)).toBe(false);
    const url = new URLSearchParams(window.location.search);
    expect(url.get(campo)).toBe(valor);
    expect(url.has(ausente)).toBe(false);
  });

  it("limpia los filtros y sus campos, vuelve a la página 1 y conserva el límite", async () => {
    const user = userEvent.setup();
    await abrirListado("/unidades?piso_dpto=B&consorcio_id=2&page=3&limit=2");

    await user.click(screen.getByRole("button", { name: "Limpiar filtros" }));

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));
    expect(screen.getByRole("textbox", { name: "Piso y departamento" })).toHaveValue("");
    expect(screen.getByRole("spinbutton", { name: "ID de consorcio" })).toHaveDisplayValue("");
    for (const params of [new URLSearchParams(window.location.search), ultimaConsulta()]) {
      expect(params.has("piso_dpto")).toBe(false);
      expect(params.has("consorcio_id")).toBe(false);
      expect(params.get("page")).toBe("1");
      expect(params.get("limit")).toBe("2");
    }
  });

  it("recupera los filtros y la consulta HTTP al abrir directamente una URL", async () => {
    await abrirListado("/unidades?piso_dpto=4%C2%B0+B&consorcio_id=2&page=2&limit=2");

    expect(screen.getByRole("textbox", { name: "Piso y departamento" })).toHaveValue("4° B");
    expect(screen.getByRole("spinbutton", { name: "ID de consorcio" })).toHaveValue(2);
    expect(ultimaConsulta().get("piso_dpto")).toBe("4° B");
    expect(ultimaConsulta().get("consorcio_id")).toBe("2");
    expect(ultimaConsulta().get("page")).toBe("2");
    expect(ultimaConsulta().get("limit")).toBe("2");
  });

  it("restaura los campos y vuelve a consultar al retroceder en el historial", async () => {
    const user = userEvent.setup();
    await abrirListado("/unidades?piso_dpto=B&consorcio_id=2&page=1&limit=2");
    const piso = screen.getByRole("textbox", { name: "Piso y departamento" });
    const consorcio = screen.getByRole("spinbutton", { name: "ID de consorcio" });
    await user.clear(piso);
    await user.type(piso, "C");
    await user.clear(consorcio);
    await user.type(consorcio, "3");
    await user.click(screen.getByRole("button", { name: /^Buscar$/ }));
    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));

    act(() => window.history.back());

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(3));
    expect(new URLSearchParams(window.location.search).get("piso_dpto")).toBe("B");
    expect(screen.getByRole("textbox", { name: "Piso y departamento" })).toHaveValue("B");
    expect(screen.getByRole("spinbutton", { name: "ID de consorcio" })).toHaveValue(2);
    expect(ultimaConsulta().get("piso_dpto")).toBe("B");
    expect(ultimaConsulta().get("consorcio_id")).toBe("2");
  });

  it.each(["0", "-1", "1.5", "9007199254740992"])(
    "impide buscar con el ID de consorcio inválido %s",
    async (valor) => {
      const user = userEvent.setup();
      await abrirListado();
      const consorcio = screen.getByRole("spinbutton", { name: "ID de consorcio" });

      await user.type(consorcio, valor);
      await user.click(screen.getByRole("button", { name: /^Buscar$/ }));

      expect(consorcio).toBeInvalid();
      expect(httpMock).toHaveBeenCalledTimes(1);
      expect(window.location.search).toBe("");
    }
  );

  it("cancela la búsqueda anterior e ignora su respuesta si llega después de la más reciente", async () => {
    const user = userEvent.setup();
    let resolverAnterior!: (response: Response) => void;
    let resolverActual!: (response: Response) => void;
    httpMock
      .mockResolvedValueOnce(respuestaListado())
      .mockReturnValueOnce(new Promise<Response>((resolve) => { resolverAnterior = resolve; }))
      .mockReturnValueOnce(new Promise<Response>((resolve) => { resolverActual = resolve; }));
    await abrirListado();

    const piso = screen.getByRole("textbox", { name: "Piso y departamento" });
    await user.type(piso, "B");
    await user.click(screen.getByRole("button", { name: /^Buscar$/ }));
    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));
    const signalAnterior = httpMock.mock.calls[1][1]?.signal;

    await user.clear(screen.getByRole("textbox", { name: "Piso y departamento" }));
    await user.type(screen.getByRole("textbox", { name: "Piso y departamento" }), "C");
    await user.click(screen.getByRole("button", { name: /^Buscar$/ }));
    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(3));
    expect(signalAnterior?.aborted).toBe(true);

    await act(async () => resolverActual(respuestaListado([unidadC])));
    expect(await screen.findByRole("link", { name: "PB C" })).toBeVisible();
    await act(async () => resolverAnterior(respuestaListado([unidadB])));

    expect(screen.getByRole("link", { name: "PB C" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "4° B" })).not.toBeInTheDocument();
    expect(new URLSearchParams(window.location.search).get("piso_dpto")).toBe("C");
  });
});
