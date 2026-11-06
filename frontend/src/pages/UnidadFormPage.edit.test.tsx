import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";

const unidadB = { id: 7, piso_dpto: "4° B", consorcio_id: 2 };
const unidadC = { id: 12, piso_dpto: "PB C", consorcio_id: 3 };
const consulta = "?piso_dpto=B&consorcio_id=2&page=2&limit=2&sortBy=id&order=desc";
const fetchMock = vi.fn<typeof fetch>();

function respuestaDetalle(unidad = unidadB) {
  return Response.json({ success: true, data: unidad });
}

function respuestaError(status: number, code: string, message: string) {
  return Response.json({ success: false, error: { code, message } }, { status });
}

function abrirEdicion(id: string | number = 7) {
  window.history.replaceState(null, "", `/unidades/${id}/editar${consulta}`);
  render(<App />);
}

async function campos() {
  const form = await screen.findByRole("form", { name: "Editar unidad funcional" });
  return {
    form,
    piso: within(form).getByRole<HTMLInputElement>("textbox", { name: "Piso y departamento" }),
    consorcio: within(form).getByRole<HTMLInputElement>("spinbutton", { name: "ID de consorcio" }),
    validar: within(form).getByRole("button", { name: "Validar datos" }),
  };
}

function comprobarLecturas(ids: number[]) {
  expect(fetchMock).toHaveBeenCalledTimes(ids.length);
  expect(fetchMock.mock.calls.map(([input]) => String(input)))
    .toEqual(ids.map((id) => `http://localhost:3000/unidades/${id}`));
  for (const [, options] of fetchMock.mock.calls) {
    expect(options?.method ?? "GET").toBe("GET");
  }
}

describe("Edición navegable de Unidad Funcional", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    vi.stubEnv("VITE_API_URL", undefined);
    fetchMock.mockReset();
    fetchMock.mockImplementation(async (input, options) => {
      const url = new URL(String(input));
      const unidad = [unidadB, unidadC].find((item) => url.pathname === `/unidades/${item.id}`);
      if (!unidad || (options?.method ?? "GET") !== "GET") {
        throw new Error(`Petición no prevista en esta prueba: ${url.href}`);
      }
      return respuestaDetalle(unidad);
    });
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("muestra la carga sin permitir editar ni validar antes de recibir los datos", async () => {
    fetchMock.mockReturnValue(new Promise<Response>(() => {}));

    abrirEdicion();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("heading", { name: "Editar unidad funcional", level: 1 })).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent(/cargando unidad/i);
    expect(screen.queryByRole("textbox", { name: "Piso y departamento" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Validar datos" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cancelar" })).toHaveAttribute("href", `/unidades/7${consulta}`);
  });

  it.each([unidadB, unidadC])("precarga los campos de la unidad $id desde la API y comunica que no guarda", async (unidad) => {
    abrirEdicion(unidad.id);

    const { form, piso, consorcio, validar } = await campos();

    comprobarLecturas([unidad.id]);
    expect(piso).toHaveValue(unidad.piso_dpto);
    expect(consorcio).toHaveValue(unidad.consorcio_id);
    expect(piso).toBeRequired();
    expect(consorcio).toBeRequired();
    expect(piso).toHaveAttribute("name", "piso_dpto");
    expect(consorcio).toHaveAttribute("name", "consorcio_id");
    expect(within(form).getAllByRole("textbox")).toHaveLength(1);
    expect(within(form).getAllByRole("spinbutton")).toHaveLength(1);
    expect(validar).toBeVisible();
    expect(screen.getByText(/guardado.*pendiente/i)).toBeVisible();
    expect(screen.queryByRole("button", { name: /guardar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(window.location.search).toBe(consulta);
  });

  it("informa que la unidad no existe y no muestra un formulario vacío para editar", async () => {
    fetchMock.mockImplementation(async () => respuestaError(404, "NOT_FOUND", "Unidad funcional no encontrada"));

    abrirEdicion(999);

    expect(await screen.findByRole("alert")).toHaveTextContent(/unidad funcional no encontrada/i);
    expect(screen.queryByRole("form", { name: "Editar unidad funcional" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Validar datos" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al listado" })).toHaveAttribute("href", `/unidades${consulta}`);
  });

  it.each([
    { caso: "un error HTTP", respuesta: () => Promise.resolve(respuestaError(500, "INTERNAL_SERVER_ERROR", "Error interno del servidor")) },
    { caso: "un fallo de conexión", respuesta: () => Promise.reject(new TypeError("Failed to fetch")) },
  ])("ofrece reintentar ante $caso sin habilitar la edición", async ({ respuesta }) => {
    fetchMock.mockImplementation(respuesta);

    abrirEdicion();

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudo cargar la unidad funcional/i);
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeVisible();
    expect(screen.queryByRole("form", { name: "Editar unidad funcional" })).not.toBeInTheDocument();
    expect(screen.queryByText(/failed to fetch|unidad funcional no encontrada/i)).not.toBeInTheDocument();
  });

  it("reintenta el mismo ID y precarga el formulario al recuperarse la consulta", async () => {
    const user = userEvent.setup();
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    abrirEdicion();
    await screen.findByRole("alert");

    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    const { piso, consorcio } = await campos();
    expect(piso).toHaveValue(unidadB.piso_dpto);
    expect(consorcio).toHaveValue(unidadB.consorcio_id);
    comprobarLecturas([7, 7]);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
  });

  it.each(["abc", "0", "9007199254740992"])("rechaza el ID de unidad inválido %s sin consultar ni habilitar un formulario", async (id) => {
    abrirEdicion(id);

    expect(await screen.findByRole("alert")).toHaveTextContent(/id de unidad funcional inválido/i);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByRole("form", { name: "Editar unidad funcional" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al listado" })).toHaveAttribute("href", `/unidades${consulta}`);
  });

  it("rechaza los campos obligatorios si se borran los datos precargados", async () => {
    const user = userEvent.setup();
    abrirEdicion();
    const { piso, consorcio, validar } = await campos();
    await user.clear(piso);
    await user.clear(consorcio);

    await user.click(validar);

    expect(piso).toBeInvalid();
    expect(consorcio).toBeInvalid();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    comprobarLecturas([7]);
  });

  it("rechaza reemplazar el piso y departamento por espacios", async () => {
    const user = userEvent.setup();
    abrirEdicion();
    const { piso, validar } = await campos();
    await user.clear(piso);
    await user.type(piso, "   ");

    await user.click(validar);

    expect(piso).toBeInvalid();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    comprobarLecturas([7]);
  });

  it.each([
    { caso: "cero", valor: "0" },
    { caso: "negativo", valor: "-1" },
    { caso: "decimal", valor: "1.5" },
    { caso: "fuera del rango entero seguro", valor: "9007199254740992" },
  ])("rechaza cambiar el consorcio por un ID $caso", async ({ valor }) => {
    const user = userEvent.setup();
    abrirEdicion();
    const { consorcio, validar } = await campos();
    await user.clear(consorcio);
    await user.type(consorcio, valor);

    await user.click(validar);

    expect(consorcio).toBeInvalid();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    comprobarLecturas([7]);
  });

  it("limita a 20 caracteres el texto que reemplaza al piso y departamento", async () => {
    const user = userEvent.setup();
    abrirEdicion();
    const { piso, validar } = await campos();
    await user.clear(piso);
    await user.paste("A".repeat(21));

    expect(piso).toHaveValue("A".repeat(20));
    expect(piso).toHaveAttribute("maxlength", "20");
    await user.click(validar);
    expect(await screen.findByRole("status")).toHaveTextContent(/datos válidos/i);
    comprobarLecturas([7]);
  });

  it("valida el borrador con Enter sin guardarlo y retira la confirmación si se vuelve a modificar", async () => {
    const user = userEvent.setup();
    abrirEdicion();
    const { piso, consorcio } = await campos();
    await user.clear(piso);
    await user.type(piso, "PB D");
    await user.clear(consorcio);
    await user.type(consorcio, "3");

    await user.keyboard("{Enter}");

    const mensaje = await screen.findByRole("status");
    expect(mensaje).toHaveTextContent(/datos válidos/i);
    expect(mensaje).toHaveTextContent(/no se guard|sin guardar|guardado.*pendiente/i);
    expect(piso).toHaveValue("PB D");
    expect(consorcio).toHaveValue(3);
    expect(window.location.pathname).toBe("/unidades/7/editar");
    expect(window.location.search).toBe(consulta);
    comprobarLecturas([7]);

    await user.type(piso, " E");

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    comprobarLecturas([7]);
  });

  it("cancela el borrador y vuelve al detalle con los datos originales y la consulta conservada", async () => {
    const user = userEvent.setup();
    abrirEdicion();
    const { piso, consorcio } = await campos();
    await user.clear(piso);
    await user.type(piso, "PB D");
    await user.clear(consorcio);
    await user.type(consorcio, "3");
    const cancelar = screen.getByRole("link", { name: "Cancelar" });
    expect(cancelar).toHaveAttribute("href", `/unidades/7${consulta}`);

    await user.click(cancelar);

    expect(await screen.findByText(unidadB.piso_dpto, { exact: true })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Detalle de unidad funcional", level: 1 })).toBeVisible();
    expect(screen.queryByText("PB D", { exact: true })).not.toBeInTheDocument();
    expect(window.location.pathname).toBe("/unidades/7");
    expect(window.location.search).toBe(consulta);
    comprobarLecturas([7, 7]);
  });

  it("cancela la consulta pendiente cuando se abandona la edición", async () => {
    const user = userEvent.setup();
    fetchMock.mockReturnValue(new Promise<Response>(() => {}));
    abrirEdicion();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const signal = fetchMock.mock.calls[0][1]?.signal;
    expect(signal?.aborted).toBe(false);

    await user.click(screen.getByRole("link", { name: "Inicio" }));

    expect(window.location.pathname).toBe("/");
    expect(signal?.aborted).toBe(true);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("consulta el nuevo ID del historial e ignora una respuesta anterior sin sobrescribir el borrador", async () => {
    const user = userEvent.setup();
    let resolverAnterior!: (response: Response) => void;
    let resolverActual!: (response: Response) => void;
    fetchMock
      .mockReturnValueOnce(new Promise<Response>((resolve) => { resolverAnterior = resolve; }))
      .mockReturnValueOnce(new Promise<Response>((resolve) => { resolverActual = resolve; }));
    window.history.replaceState(null, "", `/unidades/7/editar${consulta}`);
    window.history.pushState(null, "", `/unidades/12/editar${consulta}`);
    render(<App />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const signalAnterior = fetchMock.mock.calls[0][1]?.signal;

    act(() => window.history.back());

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(signalAnterior?.aborted).toBe(true);
    comprobarLecturas([12, 7]);
    await act(async () => resolverActual(respuestaDetalle(unidadB)));
    const { piso, consorcio } = await campos();
    expect(piso).toHaveValue(unidadB.piso_dpto);
    await user.clear(piso);
    await user.type(piso, "Borrador");

    await act(async () => resolverAnterior(respuestaDetalle(unidadC)));

    expect(piso).toHaveValue("Borrador");
    expect(consorcio).toHaveValue(unidadB.consorcio_id);
    expect(screen.getByRole("link", { name: "Cancelar" })).toHaveAttribute("href", `/unidades/7${consulta}`);
    expect(window.location.pathname).toBe("/unidades/7/editar");
  });

  it("abre el alta con campos vacíos al regresar desde la edición sin arrastrar datos ni validación", async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, "", `/unidades/nueva${consulta}`);
    window.history.pushState(null, "", `/unidades/7/editar${consulta}`);
    render(<App />);
    const { validar } = await campos();
    await user.click(validar);
    await screen.findByRole("status");

    act(() => window.history.back());

    const alta = await screen.findByRole("form", { name: "Nueva unidad funcional" });
    expect(within(alta).getByRole("textbox", { name: "Piso y departamento" })).toHaveValue("");
    expect(within(alta).getByRole("spinbutton", { name: "ID de consorcio" })).toHaveDisplayValue("");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(window.location.pathname).toBe("/unidades/nueva");
    expect(window.location.search).toBe(consulta);
    comprobarLecturas([7]);
  });
});
