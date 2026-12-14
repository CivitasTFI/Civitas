import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const unidadB = { id: 7, piso_dpto: "4° B", consorcio_id: 2 };
const unidadC = { id: 12, piso_dpto: "PB C", consorcio_id: 3 };
const datosEditados = { piso_dpto: "PB D", consorcio_id: 3 };
const consulta = "?piso_dpto=B&consorcio_id=2&page=2&limit=2&sortBy=id&order=desc";
const httpMock = vi.fn<PeticionHttpSimulada>();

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
  };
}

async function enviarFormulario(user: ReturnType<typeof userEvent.setup>) {
  await user.click((await campos()).consorcio);
  await user.keyboard("{Enter}");
}

async function editarCampos(user: ReturnType<typeof userEvent.setup>, consorcioId = "3") {
  const { piso, consorcio } = await campos();
  await user.clear(piso);
  await user.type(piso, datosEditados.piso_dpto);
  await user.clear(consorcio);
  await user.type(consorcio, consorcioId);
}

function edicionesEnviadas() {
  return httpMock.mock.calls.filter(([, options]) => options?.method === "PUT");
}

function comprobarEdicion(id: number, valores = datosEditados, indice = 0) {
  const [url, options] = edicionesEnviadas()[indice];
  expect(String(url)).toBe(`/api/unidades/${id}`);
  expect(JSON.parse(String(options?.body))).toEqual(valores);
}

async function comprobarBorrador(valores = datosEditados, id = 7) {
  const { form, piso, consorcio } = await campos();
  expect(form).toBeVisible();
  expect(piso).toHaveValue(valores.piso_dpto);
  expect(consorcio).toHaveValue(valores.consorcio_id);
  expect(window.location.pathname).toBe(`/unidades/${id}/editar`);
  expect(window.location.search).toBe(consulta);
}

async function comprobarGuardado(id = 7) {
  expect(await screen.findByRole("heading", { name: "Detalle de unidad funcional", level: 1 })).toBeVisible();
  await waitFor(() => expect(window.location.pathname).toBe(`/unidades/${id}`));
  expect(await screen.findByText("Unidad funcional actualizada correctamente.")).toHaveAttribute("role", "status");
  expect(screen.queryByRole("form", { name: "Editar unidad funcional" })).not.toBeInTheDocument();
}

function comprobarLecturas(ids: number[]) {
  expect(httpMock).toHaveBeenCalledTimes(ids.length);
  expect(httpMock.mock.calls.map(([input]) => String(input)))
    .toEqual(ids.map((id) => `/api/unidades/${id}`));
  for (const [, options] of httpMock.mock.calls) {
    expect(options?.method ?? "GET").toBe("GET");
  }
}

describe("Edición de Unidad Funcional conectada a la API", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockImplementation(async (input, options) => {
      const url = new URL(String(input), window.location.origin);
      const unidad = [unidadB, unidadC].find((item) => url.pathname === `/api/unidades/${item.id}`);
      if (unidad && (options?.method ?? "GET") === "GET") return respuestaDetalle(unidad);
      if (unidad && options?.method === "PUT") {
        return respuestaDetalle({ ...unidad, ...JSON.parse(String(options.body)) });
      }
      throw new Error(`Petición no prevista en esta prueba: ${url.href}`);
    });
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("muestra la carga sin permitir editar ni guardar antes de recibir los datos", async () => {
    httpMock.mockReturnValue(new Promise<Response>(() => {}));

    abrirEdicion();

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("heading", { name: "Editar unidad funcional", level: 1 })).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent(/cargando unidad/i);
    expect(screen.queryByRole("textbox", { name: "Piso y departamento" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Guardar cambios" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cancelar" })).toHaveAttribute("href", `/unidades/7${consulta}`);
  });

  it.each([unidadB, unidadC])("precarga los campos de la unidad $id y habilita el guardado sin escribir de entrada", async (unidad) => {
    abrirEdicion(unidad.id);

    const { form, piso, consorcio } = await campos();

    comprobarLecturas([unidad.id]);
    expect(piso).toHaveValue(unidad.piso_dpto);
    expect(consorcio).toHaveValue(unidad.consorcio_id);
    expect(piso).toBeRequired();
    expect(consorcio).toBeRequired();
    expect(piso).toHaveAttribute("name", "piso_dpto");
    expect(consorcio).toHaveAttribute("name", "consorcio_id");
    expect(within(form).getAllByRole("textbox")).toHaveLength(1);
    expect(within(form).getAllByRole("spinbutton")).toHaveLength(1);
    expect(within(form).getByRole("button", { name: "Guardar cambios" })).toBeEnabled();
    expect(screen.queryByText(/guardado.*pendiente/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(window.location.search).toBe(consulta);
  });

  it("informa que la unidad no existe y no muestra un formulario vacío para editar", async () => {
    httpMock.mockImplementation(async () => respuestaError(404, "NOT_FOUND", "Unidad funcional no encontrada"));

    abrirEdicion(999);

    expect(await screen.findByRole("alert")).toHaveTextContent(/unidad funcional no encontrada/i);
    expect(screen.queryByRole("form", { name: "Editar unidad funcional" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Guardar cambios" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al listado" })).toHaveAttribute("href", `/unidades${consulta}`);
  });

  it.each([
    { caso: "un error HTTP", respuesta: () => Promise.resolve(respuestaError(500, "INTERNAL_SERVER_ERROR", "Error interno del servidor")) },
    { caso: "un fallo de conexión", respuesta: () => Promise.reject(new TypeError("Failed to fetch")) },
  ])("ofrece reintentar ante $caso sin habilitar la edición", async ({ respuesta }) => {
    httpMock.mockImplementation(respuesta);

    abrirEdicion();

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudo cargar la unidad funcional/i);
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeVisible();
    expect(screen.queryByRole("form", { name: "Editar unidad funcional" })).not.toBeInTheDocument();
    expect(screen.queryByText(/failed to fetch|unidad funcional no encontrada/i)).not.toBeInTheDocument();
  });

  it("reintenta el mismo ID y precarga el formulario al recuperarse la consulta", async () => {
    const user = userEvent.setup();
    httpMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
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

  it.each([
    { caso: "nula", data: null },
    { caso: "de otra unidad", data: unidadC },
  ])("impide editar y permite recuperar la unidad ante una precarga $caso", async ({ data }) => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(Response.json({ success: true, data }));

    abrirEdicion();

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudo cargar la unidad funcional/i);
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
    comprobarLecturas([7]);

    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    const { piso, consorcio } = await campos();
    expect(piso).toHaveValue(unidadB.piso_dpto);
    expect(consorcio).toHaveValue(unidadB.consorcio_id);
    comprobarLecturas([7, 7]);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it.each(["abc", "0", "9007199254740992"])("rechaza el ID de unidad inválido %s sin consultar ni habilitar un formulario", async (id) => {
    abrirEdicion(id);

    expect(await screen.findByRole("alert")).toHaveTextContent(/id de unidad funcional inválido/i);
    expect(httpMock).not.toHaveBeenCalled();
    expect(screen.queryByRole("form", { name: "Editar unidad funcional" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al listado" })).toHaveAttribute("href", `/unidades${consulta}`);
  });

  it("rechaza los campos obligatorios si se borran los datos precargados", async () => {
    const user = userEvent.setup();
    abrirEdicion();
    const { piso, consorcio } = await campos();
    await user.clear(piso);
    await user.clear(consorcio);

    await enviarFormulario(user);

    expect(piso).toBeInvalid();
    expect(consorcio).toBeInvalid();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    comprobarLecturas([7]);
  });

  it("rechaza reemplazar el piso y departamento por espacios", async () => {
    const user = userEvent.setup();
    abrirEdicion();
    const { piso } = await campos();
    await user.clear(piso);
    await user.type(piso, "   ");

    await enviarFormulario(user);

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
    const { consorcio } = await campos();
    await user.clear(consorcio);
    await user.type(consorcio, valor);

    await enviarFormulario(user);

    expect(consorcio).toBeInvalid();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    comprobarLecturas([7]);
  });

  it("limita a 20 caracteres el texto que reemplaza al piso y departamento", async () => {
    const user = userEvent.setup();
    abrirEdicion();
    const { piso } = await campos();
    await user.clear(piso);
    await user.paste("A".repeat(21));

    expect(piso).toHaveValue("A".repeat(20));
    expect(piso).toHaveAttribute("maxlength", "20");
    await enviarFormulario(user);
    await waitFor(() => expect(edicionesEnviadas()).toHaveLength(1));
    comprobarEdicion(7, { piso_dpto: "A".repeat(20), consorcio_id: 2 });
    await comprobarGuardado();
  });

  it("guarda ambos campos con Enter y conserva la consulta del listado", async () => {
    const user = userEvent.setup();
    abrirEdicion();
    const { piso, consorcio } = await campos();
    await user.clear(piso);
    await user.type(piso, "PB D");
    await user.clear(consorcio);
    await user.type(consorcio, "3");

    await user.keyboard("{Enter}");

    await waitFor(() => expect(edicionesEnviadas()).toHaveLength(1));
    comprobarEdicion(7);
    await comprobarGuardado();
    expect(window.location.search).toBe(consulta);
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
    httpMock.mockReturnValue(new Promise<Response>(() => {}));
    abrirEdicion();
    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    const signal = httpMock.mock.calls[0][1]?.signal;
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
    httpMock
      .mockReturnValueOnce(new Promise<Response>((resolve) => { resolverAnterior = resolve; }))
      .mockReturnValueOnce(new Promise<Response>((resolve) => { resolverActual = resolve; }));
    window.history.replaceState(null, "", `/unidades/7/editar${consulta}`);
    window.history.pushState(null, "", `/unidades/12/editar${consulta}`);
    render(<App />);
    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    const signalAnterior = httpMock.mock.calls[0][1]?.signal;

    act(() => window.history.back());

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(2));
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

  it("abre el alta con campos vacíos al regresar desde la edición sin arrastrar el borrador ni su error", async () => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(respuestaDetalle()).mockRejectedValueOnce(new TypeError("Failed to fetch"));
    window.history.replaceState(null, "", `/unidades/nueva${consulta}`);
    window.history.pushState(null, "", `/unidades/7/editar${consulta}`);
    render(<App />);
    await editarCampos(user);
    await enviarFormulario(user);
    await screen.findByRole("alert");

    act(() => window.history.back());

    const alta = await screen.findByRole("form", { name: "Nueva unidad funcional" });
    expect(within(alta).getByRole("textbox", { name: "Piso y departamento" })).toHaveValue("");
    expect(within(alta).getByRole("spinbutton", { name: "ID de consorcio" })).toHaveDisplayValue("");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(window.location.pathname).toBe("/unidades/nueva");
    expect(window.location.search).toBe(consulta);
    expect(httpMock).toHaveBeenCalledTimes(2);
    expect(edicionesEnviadas()).toHaveLength(1);
    comprobarEdicion(7);
  });

  it.each([unidadB, unidadC])("envía los dos campos por PUT a la unidad $id y confirma la respuesta exitosa", async (unidad) => {
    const user = userEvent.setup();
    abrirEdicion(unidad.id);
    await editarCampos(user);

    await enviarFormulario(user);

    await waitFor(() => expect(edicionesEnviadas()).toHaveLength(1));
    comprobarEdicion(unidad.id);
    await comprobarGuardado(unidad.id);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(window.location.search).toBe(consulta);
  });

  it("muestra que está guardando y no confirma la edición hasta recibir la respuesta", async () => {
    const user = userEvent.setup();
    let resolver!: (response: Response) => void;
    httpMock.mockResolvedValueOnce(respuestaDetalle())
      .mockReturnValueOnce(new Promise<Response>((resolve) => { resolver = resolve; }));
    abrirEdicion();
    await editarCampos(user);

    await enviarFormulario(user);

    await waitFor(() => expect(edicionesEnviadas()).toHaveLength(1));
    expect(screen.getByRole("status")).toHaveTextContent(/guardando/i);
    expect(screen.queryByText(/unidad funcional actualizada correctamente/i)).not.toBeInTheDocument();
    await comprobarBorrador();

    await act(async () => { resolver(respuestaDetalle({ ...unidadB, ...datosEditados })); });

    await comprobarGuardado();
  });

  it("bloquea el botón y evita otro PUT mientras el primer guardado está pendiente", async () => {
    const user = userEvent.setup();
    let resolver!: (response: Response) => void;
    httpMock.mockResolvedValueOnce(respuestaDetalle())
      .mockReturnValueOnce(new Promise<Response>((resolve) => { resolver = resolve; }));
    abrirEdicion();
    await editarCampos(user);

    await enviarFormulario(user);

    await waitFor(() => expect(edicionesEnviadas()).toHaveLength(1));
    const guardar = screen.getByRole("button", { name: /guardar cambios|guardando/i });
    expect(guardar).toBeDisabled();
    await user.click(guardar);
    await user.keyboard("{Enter}");
    expect(edicionesEnviadas()).toHaveLength(1);

    await act(async () => { resolver(respuestaDetalle({ ...unidadB, ...datosEditados })); });

    await comprobarGuardado();
    expect(edicionesEnviadas()).toHaveLength(1);
  });

  it("muestra los detalles de validación del PUT sin perder el borrador", async () => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(respuestaDetalle()).mockResolvedValueOnce(Response.json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Los datos enviados no son válidos",
        details: [{ path: ["piso_dpto"], message: "El piso y departamento debe tener hasta 20 caracteres" }],
      },
    }, { status: 400 }));
    abrirEdicion();
    await editarCampos(user);

    await enviarFormulario(user);

    const error = await screen.findByRole("alert");
    expect(error).toHaveTextContent("Los datos enviados no son válidos");
    expect(error).toHaveTextContent("El piso y departamento debe tener hasta 20 caracteres");
    await comprobarBorrador();
    expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeEnabled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it.each([
    { caso: "unidad inexistente", status: 404, code: "NOT_FOUND", message: "Unidad funcional no encontrada", consorcio: 3 },
    { caso: "consorcio inexistente", status: 404, code: "NOT_FOUND", message: "Consorcio no encontrado", consorcio: 999 },
    { caso: "error interno", status: 500, code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor", consorcio: 3 },
  ])("conserva el formulario y el borrador ante $caso al guardar", async ({ status, code, message, consorcio }) => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(respuestaDetalle()).mockResolvedValueOnce(respuestaError(status, code, message));
    abrirEdicion();
    await editarCampos(user, String(consorcio));

    await enviarFormulario(user);

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    await comprobarBorrador({ ...datosEditados, consorcio_id: consorcio });
    expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeEnabled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("muestra un error de conexión en español y conserva los cambios del borrador", async () => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(respuestaDetalle()).mockRejectedValueOnce(new TypeError("Failed to fetch"));
    abrirEdicion();
    await editarCampos(user);

    await enviarFormulario(user);

    const error = await screen.findByRole("alert");
    expect(error).toHaveTextContent(/no se pudo (guardar|actualizar|editar)/i);
    expect(error).not.toHaveTextContent("Failed to fetch");
    await comprobarBorrador();
    expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeEnabled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("permite corregir el consorcio después de un 404 y guardar el borrador corregido", async () => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(respuestaDetalle())
      .mockResolvedValueOnce(respuestaError(404, "NOT_FOUND", "Consorcio no encontrado"));
    abrirEdicion();
    await editarCampos(user, "999");
    await enviarFormulario(user);
    expect(await screen.findByRole("alert")).toHaveTextContent("Consorcio no encontrado");
    await comprobarBorrador({ ...datosEditados, consorcio_id: 999 });

    const { consorcio } = await campos();
    await user.clear(consorcio);
    await user.type(consorcio, "3");
    await enviarFormulario(user);

    await comprobarGuardado();
    expect(edicionesEnviadas()).toHaveLength(2);
    comprobarEdicion(7, { ...datosEditados, consorcio_id: 999 });
    comprobarEdicion(7, datosEditados, 1);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("permite reintentar los mismos cambios después de un fallo de red y retira el error al guardar", async () => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(respuestaDetalle()).mockRejectedValueOnce(new TypeError("Failed to fetch"));
    abrirEdicion();
    await editarCampos(user);
    await enviarFormulario(user);
    expect(await screen.findByRole("alert")).toBeVisible();
    await comprobarBorrador();

    await enviarFormulario(user);

    await comprobarGuardado();
    expect(edicionesEnviadas()).toHaveLength(2);
    comprobarEdicion(7);
    comprobarEdicion(7, datosEditados, 1);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("rechaza la respuesta de otra unidad sin confirmar el guardado ni descartar el borrador", async () => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(respuestaDetalle()).mockResolvedValueOnce(respuestaDetalle({ ...unidadC, ...datosEditados }));
    abrirEdicion();
    await editarCampos(user);

    await enviarFormulario(user);

    expect(await screen.findByRole("alert")).toHaveTextContent(/respuesta inválida/i);
    await comprobarBorrador();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it.each([
    { caso: "nulo", data: null },
    { caso: "con solo el ID", data: { id: unidadB.id } },
  ])("conserva el borrador y permite reintentar tras un 200 $caso", async ({ data }) => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(respuestaDetalle())
      .mockResolvedValueOnce(Response.json({ success: true, data }, { status: 200 }));
    abrirEdicion();
    await editarCampos(user);

    await enviarFormulario(user);

    expect(await screen.findByRole("alert")).toHaveTextContent(/respuesta inválida/i);
    await comprobarBorrador();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    await enviarFormulario(user);

    await comprobarGuardado();
    expect(edicionesEnviadas()).toHaveLength(2);
    comprobarEdicion(7, datosEditados, 1);
  });

  it("informa el error y conserva el borrador si el PUT devuelve JSON malformado con estado 200", async () => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(respuestaDetalle()).mockResolvedValueOnce(new Response('{"success":true,"data":', {
      status: 200, headers: { "Content-Type": "application/json" },
    }));
    abrirEdicion();
    await editarCampos(user);

    await enviarFormulario(user);

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudo (guardar|actualizar|editar)/i);
    await comprobarBorrador();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it.each([unidadB, unidadC])("vuelve a consultar el detalle actualizado de la unidad $id y regresa al listado con sus filtros", async (unidad) => {
    const user = userEvent.setup();
    let persistida = { ...unidad };
    httpMock.mockImplementation(async (input, options) => {
      const url = new URL(String(input), window.location.origin);
      const metodo = options?.method ?? "GET";
      if (url.pathname === `/api/unidades/${unidad.id}` && metodo === "GET") {
        return respuestaDetalle(persistida);
      }
      if (url.pathname === `/api/unidades/${unidad.id}` && metodo === "PUT") {
        persistida = { ...unidad, ...JSON.parse(String(options?.body)) };
        return respuestaDetalle(persistida);
      }
      if (url.pathname === "/api/unidades" && metodo === "GET") {
        return Response.json({
          success: true,
          data: { data: [], meta: { page: 2, limit: 2, total: 0, totalPages: 0 } },
        });
      }
      throw new Error(`Petición no prevista: ${metodo} ${url.href}`);
    });
    abrirEdicion(unidad.id);
    await editarCampos(user);

    await enviarFormulario(user);

    await comprobarGuardado(unidad.id);
    const detalle = await screen.findByRole("region", { name: "Datos de la unidad funcional" });
    for (const valor of [String(unidad.id), datosEditados.piso_dpto, String(datosEditados.consorcio_id)]) {
      expect(within(detalle).getByText(valor, { exact: true })).toBeVisible();
    }
    expect(within(detalle).queryByText(unidad.piso_dpto, { exact: true })).not.toBeInTheDocument();
    expect(window.location.search).toBe(consulta);
    expect(httpMock.mock.calls.map(([input, options]) => `${options?.method ?? "GET"} ${new URL(String(input), window.location.origin).pathname}`))
      .toEqual([`GET /api/unidades/${unidad.id}`, `PUT /api/unidades/${unidad.id}`, `GET /api/unidades/${unidad.id}`]);
    comprobarEdicion(unidad.id);
    expect(screen.getByRole("link", { name: "Editar unidad" })).toHaveAttribute("href", `/unidades/${unidad.id}/editar${consulta}`);
    const volver = screen.getByRole("link", { name: "Volver al listado" });
    expect(volver).toHaveAttribute("href", `/unidades${consulta}`);

    await user.click(volver);

    expect(await screen.findByText("No hay unidades funcionales que coincidan con la búsqueda.")).toBeVisible();
    expect(window.location.pathname).toBe("/unidades");
    expect(window.location.search).toBe(consulta);
    expect(httpMock).toHaveBeenCalledTimes(4);
    const [input, options] = httpMock.mock.calls[3];
    const url = new URL(String(input), window.location.origin);
    expect(url.pathname).toBe("/api/unidades");
    expect(options?.method ?? "GET").toBe("GET");
    expect(Object.fromEntries(url.searchParams)).toEqual(Object.fromEntries(new URLSearchParams(consulta)));
    expect(screen.queryByText("Unidad funcional actualizada correctamente.")).not.toBeInTheDocument();
    expect(edicionesEnviadas()).toHaveLength(1);
  });

  it("respeta Cancelar y no agrega una confirmación si el PUT termina después de volver al detalle", async () => {
    const user = userEvent.setup();
    let resolver!: (response: Response) => void;
    httpMock.mockResolvedValueOnce(respuestaDetalle())
      .mockReturnValueOnce(new Promise<Response>((resolve) => { resolver = resolve; }));
    abrirEdicion();
    await editarCampos(user);
    await enviarFormulario(user);
    await waitFor(() => expect(edicionesEnviadas()).toHaveLength(1));

    await user.click(screen.getByRole("link", { name: "Cancelar" }));

    expect(await screen.findByRole("region", { name: "Datos de la unidad funcional" })).toBeVisible();
    expect(window.location.pathname).toBe("/unidades/7");
    expect(window.location.search).toBe(consulta);
    expect(screen.queryByText("Unidad funcional actualizada correctamente.")).not.toBeInTheDocument();

    await act(async () => { resolver(respuestaDetalle({ ...unidadB, ...datosEditados })); });

    expect(window.location.pathname).toBe("/unidades/7");
    expect(window.location.search).toBe(consulta);
    expect(screen.queryByText("Unidad funcional actualizada correctamente.")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Editar unidad" })).toHaveAttribute("href", `/unidades/7/editar${consulta}`);
    expect(httpMock).toHaveBeenCalledTimes(3);
    comprobarEdicion(7);
  });

  it.each([
    { caso: "un éxito", respuesta: () => respuestaDetalle({ ...unidadB, ...datosEditados }) },
    { caso: "un error", respuesta: () => respuestaError(500, "INTERNAL_SERVER_ERROR", "Error interno del servidor") },
  ])("conserva el borrador de otra unidad y permite guardarlo si el PUT anterior devuelve $caso", async ({ respuesta }) => {
    const user = userEvent.setup();
    let resolverAnterior!: (response: Response) => void;
    httpMock.mockResolvedValueOnce(respuestaDetalle())
      .mockReturnValueOnce(new Promise<Response>((resolve) => { resolverAnterior = resolve; }));
    window.history.replaceState(null, "", `/unidades/12/editar${consulta}`);
    window.history.pushState(null, "", `/unidades/7/editar${consulta}`);
    render(<App />);
    await editarCampos(user);
    await enviarFormulario(user);
    await waitFor(() => expect(edicionesEnviadas()).toHaveLength(1));

    act(() => window.history.back());

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(3));
    expect(window.location.pathname).toBe("/unidades/12/editar");
    const { piso, consorcio } = await campos();
    await waitFor(() => expect(piso).toHaveValue(unidadC.piso_dpto));
    const nuevoBorrador = { piso_dpto: "Otro borrador", consorcio_id: 2 };
    await user.clear(piso);
    await user.type(piso, nuevoBorrador.piso_dpto);
    await user.clear(consorcio);
    await user.type(consorcio, String(nuevoBorrador.consorcio_id));

    await act(async () => { resolverAnterior(respuesta()); });

    await comprobarBorrador(nuevoBorrador, 12);
    expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeEnabled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(httpMock).toHaveBeenCalledTimes(3);

    await enviarFormulario(user);

    await comprobarGuardado(12);
    expect(edicionesEnviadas()).toHaveLength(2);
    comprobarEdicion(7);
    comprobarEdicion(12, nuevoBorrador, 1);
  });
});
