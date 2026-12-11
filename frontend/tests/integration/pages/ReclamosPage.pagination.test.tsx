import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";
import type { ReclamosPaginados } from "../../../src/types/reclamo.types";

const reclamos = [
  {
    id: 7,
    titulo: "Reclamo 1",
    descripcion: "Desc 1",
    estado: "Abierto" as const,
    fecha_creacion: "2026-10-01T12:00:00.000Z",
    consorcio_id: 1,
  unidad_funcional_id: 2,
    tipo_reclamo: "Mantenimiento" as const,
  },
  {
    id: 12,
    titulo: "Reclamo 2",
    descripcion: "Desc 2",
    estado: "Abierto" as const,
    fecha_creacion: "2026-10-02T12:00:00.000Z",
    consorcio_id: 1,
  unidad_funcional_id: 2,
    tipo_reclamo: "Mantenimiento" as const,
  },
  {
    id: 21,
    titulo: "Reclamo 3",
    descripcion: "Desc 3",
    estado: "Abierto" as const,
    fecha_creacion: "2026-10-03T12:00:00.000Z",
    consorcio_id: 1,
  unidad_funcional_id: 2,
    tipo_reclamo: "Mantenimiento" as const,
  },
  {
    id: 22,
    titulo: "Reclamo 4",
    descripcion: "Desc 4",
    estado: "Abierto" as const,
    fecha_creacion: "2026-10-04T12:00:00.000Z",
    consorcio_id: 1,
  unidad_funcional_id: 2,
    tipo_reclamo: "Mantenimiento" as const,
  },
  {
    id: 31,
    titulo: "Reclamo 5",
    descripcion: "Desc 5",
    estado: "Abierto" as const,
    fecha_creacion: "2026-10-05T12:00:00.000Z",
    consorcio_id: 1,
  unidad_funcional_id: 2,
    tipo_reclamo: "Mantenimiento" as const,
  },
];

const paginas: Record<string, ReclamosPaginados> = {
  "1-2": { data: [reclamos[0], reclamos[1]], meta: { page: 1, limit: 2, total: 5, totalPages: 3 } },
  "2-2": { data: [reclamos[2], reclamos[3]], meta: { page: 2, limit: 2, total: 5, totalPages: 3 } },
  "3-2": { data: [reclamos[4]], meta: { page: 3, limit: 2, total: 5, totalPages: 3 } },
  "4-2": { data: [], meta: { page: 4, limit: 2, total: 5, totalPages: 3 } },
  "1-5": { data: reclamos, meta: { page: 1, limit: 5, total: 5, totalPages: 1 } },
  "1-10": { data: reclamos, meta: { page: 1, limit: 10, total: 5, totalPages: 1 } },
};

const httpMock = vi.fn<PeticionHttpSimulada>();
const filtros = "estado=Abierto&unidad_funcional_id=2";

function ultimaConsulta() {
  return new URL(String(httpMock.mock.calls[httpMock.mock.calls.length - 1][0]), window.location.origin)
    .searchParams;
}

function comprobarParametros(page: string, limit: string) {
  for (const params of [new URLSearchParams(window.location.search), ultimaConsulta()]) {
    expect(params.get("page")).toBe(page);
    expect(params.get("limit")).toBe(limit);
    expect(params.get("estado")).toBe("Abierto");
    expect(params.get("unidad_funcional_id")).toBe("2");
  }
}

async function abrirListado(ruta: string) {
  window.history.replaceState(null, "", ruta);
  render(<App />);
  return screen.findByRole("table", { name: "Reclamos" });
}

describe("Paginación de Reclamos", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockImplementation(async (input) => {
      const params = new URL(String(input), window.location.origin).searchParams;
      const key = `${params.get("page") ?? "1"}-${params.get("limit") ?? "10"}`;
      const pagina = paginas[key];
      if (!pagina) throw new Error(`Página no prevista en la prueba: ${key}`);
      return Response.json({ success: true, data: pagina });
    });
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("usa 10 por página y ofrece las cantidades 2, 5 y 10", async () => {
    await abrirListado("/reclamos");

    const selector = screen.getByRole("combobox", { name: "Reclamos por página" });
    expect(selector).toHaveValue("10");
    expect(within(selector).getAllByRole("option").map((option) => option.getAttribute("value"))).toEqual([
      "2",
      "5",
      "10",
    ]);
    expect(screen.getByText("Mostrando 1–5 de 5 reclamos")).toBeVisible();
    expect(screen.getByText("Página 1 de 1")).toBeVisible();
  });

  it("muestra el rango y el total de la primera página y deshabilita Anterior", async () => {
    await abrirListado(`/reclamos?page=1&limit=2&${filtros}`);

    const nav = screen.getByRole("navigation", { name: "Paginación de reclamos" });
    expect(screen.getByText("Mostrando 1–2 de 5 reclamos")).toBeVisible();
    expect(screen.getByText("Página 1 de 3")).toBeVisible();
    expect(within(nav).getByRole("button", { name: "Anterior" })).toBeDisabled();
    expect(within(nav).getByRole("button", { name: "Siguiente" })).toBeEnabled();
  });

  it("consulta la página siguiente conservando el límite y los filtros", async () => {
    const user = userEvent.setup();
    await abrirListado(`/reclamos?page=1&limit=2&${filtros}`);

    await user.click(screen.getByRole("button", { name: "Siguiente" }));

    expect(await screen.findByText("Mostrando 3–4 de 5 reclamos")).toBeVisible();
    expect(screen.getByText("Página 2 de 3")).toBeVisible();
    comprobarParametros("2", "2");
    expect(httpMock).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("link", { name: "Reclamo 3" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "Reclamo 1" })).not.toBeInTheDocument();
  });

  it("consulta la página anterior conservando el límite y los filtros", async () => {
    const user = userEvent.setup();
    await abrirListado(`/reclamos?page=2&limit=2&${filtros}`);

    await user.click(screen.getByRole("button", { name: "Anterior" }));

    expect(await screen.findByText("Mostrando 1–2 de 5 reclamos")).toBeVisible();
    comprobarParametros("1", "2");
    expect(httpMock).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("link", { name: "Reclamo 1" })).toBeVisible();
  });

  it("calcula el rango de una última página incompleta y no permite avanzar", async () => {
    const user = userEvent.setup();
    await abrirListado(`/reclamos?page=3&limit=2&${filtros}`);

    expect(screen.getByText("Mostrando 5–5 de 5 reclamos")).toBeVisible();
    expect(screen.getByText("Página 3 de 3")).toBeVisible();
    expect(screen.getByRole("button", { name: "Anterior" })).toBeEnabled();
    const siguiente = screen.getByRole("button", { name: "Siguiente" });
    expect(siguiente).toBeDisabled();

    await user.click(siguiente);

    expect(httpMock).toHaveBeenCalledTimes(1);
    comprobarParametros("3", "2");
  });

  it.each([
    { page: "3", limiteInicial: "2", limiteNuevo: "5", indicador: "Mostrando 1–5 de 5 reclamos" },
    { page: "1", limiteInicial: "10", limiteNuevo: "2", indicador: "Mostrando 1–2 de 5 reclamos" },
  ])(
    "cambia el límite de $limiteInicial a $limiteNuevo y vuelve a la página 1",
    async ({ page, limiteInicial, limiteNuevo, indicador }) => {
      const user = userEvent.setup();
      await abrirListado(`/reclamos?page=${page}&limit=${limiteInicial}&${filtros}`);

      await user.selectOptions(screen.getByRole("combobox", { name: "Reclamos por página" }), limiteNuevo);

      expect(await screen.findByText(indicador)).toBeVisible();
      comprobarParametros("1", limiteNuevo);
      expect(screen.getByRole("combobox", { name: "Reclamos por página" })).toHaveValue(limiteNuevo);
      expect(httpMock).toHaveBeenCalledTimes(2);
    }
  );

  it("muestra cero registros y deshabilita ambos botones cuando no hay resultados", async () => {
    httpMock.mockImplementation(async () =>
      Response.json({
        success: true,
        data: { data: [], meta: { page: 1, limit: 2, total: 0, totalPages: 0 } },
      })
    );
    await abrirListado(`/reclamos?page=1&limit=2&${filtros}`);

    expect(screen.getByText("Mostrando 0–0 de 0 reclamos")).toBeVisible();
    expect(screen.getByText("Sin páginas")).toBeVisible();
    expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeDisabled();
    expect(screen.getByText("No hay reclamos que coincidan con la búsqueda.")).toBeVisible();
  });

  it("permite volver desde una página fuera de rango sin inventar registros ni alterar el total", async () => {
    const user = userEvent.setup();
    await abrirListado(`/reclamos?page=4&limit=2&${filtros}`);

    expect(screen.getByText("Mostrando 0–0 de 5 reclamos")).toBeVisible();
    expect(screen.getByText("Página fuera de rango")).toBeVisible();
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Anterior" }));

    expect(await screen.findByText("Mostrando 5–5 de 5 reclamos")).toBeVisible();
    comprobarParametros("3", "2");
    expect(httpMock).toHaveBeenCalledTimes(2);
  });

  it("restaura la página y su consulta al retroceder en el historial", async () => {
    const user = userEvent.setup();
    await abrirListado(`/reclamos?page=1&limit=2&${filtros}`);
    await user.click(screen.getByRole("button", { name: "Siguiente" }));
    await screen.findByText("Mostrando 3–4 de 5 reclamos");

    act(() => window.history.back());

    expect(await screen.findByText("Mostrando 1–2 de 5 reclamos")).toBeVisible();
    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(3));
    comprobarParametros("1", "2");
    expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
  });

  it("conserva la página actual al abrir el detalle desde el listado paginado", async () => {
    const user = userEvent.setup();
    const consulta = `?page=2&limit=2&${filtros}`;
    const table = await abrirListado(`/reclamos${consulta}`);
    const link = within(table).getByRole("link", { name: "Reclamo 3" });
    expect(link).toHaveAttribute("href", `/reclamos/21${consulta}`);
    httpMock.mockResolvedValueOnce(Response.json({ success: true, data: reclamos[2] }));

    await user.click(link);

    expect(window.location.pathname).toBe("/reclamos/21");
    expect(window.location.search).toBe(consulta);
    expect(screen.getByRole("heading", { name: "Detalle de reclamo", level: 1 })).toBeVisible();
    expect(await screen.findByText("Reclamo 3", { exact: true })).toBeVisible();
  });
});

