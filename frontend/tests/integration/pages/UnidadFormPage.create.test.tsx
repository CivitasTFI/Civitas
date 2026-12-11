import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const httpMock = vi.fn<PeticionHttpSimulada>();
const consulta = "?piso_dpto=B&consorcio_id=2&page=2&limit=2&sortBy=id&order=desc";
const datos = { piso_dpto: "4° B", consorcio_id: 2 };

function respuestaAlta(valores = datos) {
  return Response.json({ success: true, data: { id: 7, ...valores } }, { status: 201 });
}

function abrirAlta(search = "") {
  window.history.replaceState(null, "", `/unidades/nueva${search}`);
  render(<App />);
}

function campos() {
  const form = screen.getByRole("form", { name: "Nueva unidad funcional" });
  return {
    form,
    piso: within(form).getByRole<HTMLInputElement>("textbox", { name: "Piso y departamento" }),
    consorcio: within(form).getByRole<HTMLInputElement>("spinbutton", { name: "ID de consorcio" }),
  };
}

async function enviarFormulario(user: ReturnType<typeof userEvent.setup>) {
  await user.click(campos().consorcio);
  await user.keyboard("{Enter}");
}

async function completarFormulario(user: ReturnType<typeof userEvent.setup>, consorcioId = "2") {
  const { piso, consorcio } = campos();
  await user.type(piso, datos.piso_dpto);
  await user.type(consorcio, consorcioId);
}

function altasEnviadas() {
  return httpMock.mock.calls.filter(([, options]) => options?.method === "POST");
}

function comprobarEnvio(valores = datos, indice = 0) {
  const [url, options] = altasEnviadas()[indice];
  expect(String(url)).toBe("/api/unidades");
  expect(options?.method).toBe("POST");
  expect(JSON.parse(String(options?.body))).toEqual(valores);
}

function comprobarBorrador(consorcioId = 2) {
  const { form, piso, consorcio } = campos();
  expect(form).toBeVisible();
  expect(piso).toHaveValue(datos.piso_dpto);
  expect(consorcio).toHaveValue(consorcioId);
  expect(window.location.pathname).toBe("/unidades/nueva");
  expect(window.location.search).toBe(consulta);
}

async function comprobarCreacion(id = 7) {
  expect(await screen.findByRole("heading", { name: "Detalle de unidad funcional", level: 1 })).toBeVisible();
  await waitFor(() => expect(window.location.pathname).toBe(`/unidades/${id}`));
  expect(await screen.findByText("Unidad funcional creada correctamente.")).toHaveAttribute("role", "status");
  expect(screen.queryByRole("form", { name: "Nueva unidad funcional" })).not.toBeInTheDocument();
}

describe("Alta de Unidad Funcional conectada a la API", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockImplementation(async (input, options) => {
      if (String(input) === "/api/unidades" && options?.method === "POST") {
        return respuestaAlta();
      }
      if (String(input) === "/api/unidades/7" && (options?.method ?? "GET") === "GET") {
        return Response.json({ success: true, data: { id: 7, ...datos } });
      }
      throw new Error(`Petición no prevista: ${String(input)}`);
    });
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("presenta un formulario accesible con los dos campos vacíos y obligatorios, sin ingresar el ID de la unidad", () => {
    abrirAlta(consulta);

    const { form, piso, consorcio } = campos();
    expect(form).toBeVisible();
    expect(piso).toHaveValue("");
    expect(piso).toBeRequired();
    expect(piso).toHaveAttribute("name", "piso_dpto");
    expect(consorcio).toHaveDisplayValue("");
    expect(consorcio).toBeRequired();
    expect(consorcio).toHaveAttribute("name", "consorcio_id");
    expect(within(form).getAllByRole("textbox")).toHaveLength(1);
    expect(within(form).getAllByRole("spinbutton")).toHaveLength(1);
    expect(within(form).getByRole("button", { name: "Guardar unidad" })).toBeEnabled();
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("ofrece guardar sin anunciar cambios pendientes ni una creación antes de enviar", () => {
    abrirAlta();

    expect(screen.getByRole("button", { name: "Guardar unidad" })).toBeVisible();
    expect(screen.queryByText(/guardado.*pendiente/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("rechaza el envío cuando ambos campos están vacíos", async () => {
    const user = userEvent.setup();
    abrirAlta();
    const { piso, consorcio } = campos();

    await enviarFormulario(user);

    expect(piso).toBeInvalid();
    expect(consorcio).toBeInvalid();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("exige piso y departamento aunque el consorcio sea válido", async () => {
    const user = userEvent.setup();
    abrirAlta();
    const { piso, consorcio } = campos();
    await user.type(consorcio, "2");

    await enviarFormulario(user);

    expect(piso).toBeInvalid();
    expect(consorcio).toBeValid();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("exige el consorcio aunque piso y departamento sean válidos", async () => {
    const user = userEvent.setup();
    abrirAlta();
    const { piso, consorcio } = campos();
    await user.type(piso, "4° B");

    await enviarFormulario(user);

    expect(piso).toBeValid();
    expect(consorcio).toBeInvalid();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("rechaza piso y departamento compuestos solamente por espacios", async () => {
    const user = userEvent.setup();
    abrirAlta();
    const { piso, consorcio } = campos();
    await user.type(piso, "   ");
    await user.type(consorcio, "2");

    await enviarFormulario(user);

    expect(piso).toBeInvalid();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("limita a 20 caracteres el piso y departamento incluso al pegar texto", async () => {
    const user = userEvent.setup();
    abrirAlta();
    const { piso } = campos();

    await user.click(piso);
    await user.paste("A".repeat(21));

    expect(piso).toHaveAttribute("maxlength", "20");
    expect(piso).toHaveValue("A".repeat(20));
    expect(httpMock).not.toHaveBeenCalled();
  });

  it.each([
    { caso: "cero", valor: "0" },
    { caso: "negativo", valor: "-1" },
    { caso: "decimal", valor: "1.5" },
    { caso: "fuera del rango entero seguro", valor: "9007199254740992" },
  ])("rechaza un ID de consorcio $caso", async ({ valor }) => {
    const user = userEvent.setup();
    abrirAlta();
    const { piso, consorcio } = campos();
    await user.type(piso, "4° B");
    await user.type(consorcio, valor);

    await enviarFormulario(user);

    expect(consorcio).toBeInvalid();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(httpMock).not.toHaveBeenCalled();
  });

  it.each([
    { caso: "habituales", piso: "4° B", consorcio: "2" },
    { caso: "en los límites admitidos", piso: "A".repeat(20), consorcio: String(Number.MAX_SAFE_INTEGER) },
  ])("envía datos válidos $caso y confirma la creación después de recibir la respuesta", async ({ piso: texto, consorcio: id }) => {
    const user = userEvent.setup();
    const enviados = { piso_dpto: texto, consorcio_id: Number(id) };
    httpMock.mockResolvedValueOnce(respuestaAlta(enviados));
    abrirAlta(consulta);
    const { piso, consorcio } = campos();
    await user.type(piso, texto);
    await user.type(consorcio, id);

    await enviarFormulario(user);

    await waitFor(() => expect(altasEnviadas()).toHaveLength(1));
    comprobarEnvio(enviados);
    await comprobarCreacion();
    expect(window.location.search).toBe(consulta);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("permite corregir un piso compuesto solo por espacios y enviar los datos válidos", async () => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(respuestaAlta({ piso_dpto: "PB C", consorcio_id: 2 }));
    abrirAlta();
    const { piso, consorcio } = campos();
    await user.type(piso, "   ");
    await user.type(consorcio, "2");
    await enviarFormulario(user);
    expect(piso).toBeInvalid();
    expect(httpMock).not.toHaveBeenCalled();

    await user.clear(piso);
    await user.type(piso, "PB C");
    await enviarFormulario(user);

    await waitFor(() => expect(altasEnviadas()).toHaveLength(1));
    comprobarEnvio({ piso_dpto: "PB C", consorcio_id: 2 });
    await comprobarCreacion();
  });

  it("vuelve al listado con la consulta original sin guardar el borrador", async () => {
    const user = userEvent.setup();
    abrirAlta(consulta);
    const { piso, consorcio } = campos();
    await user.type(piso, "PB C");
    await user.type(consorcio, "3");
    expect(httpMock).not.toHaveBeenCalled();
    httpMock.mockImplementation(async (input, options) => {
      const url = new URL(String(input), window.location.origin);
      if (url.pathname !== "/api/unidades" || (options?.method ?? "GET") !== "GET") {
        throw new Error(`Petición no prevista: ${url.href}`);
      }
      return Response.json({
        success: true,
        data: { data: [], meta: { page: 2, limit: 2, total: 0, totalPages: 0 } },
      });
    });
    const volver = screen.getByRole("link", { name: "Volver al listado" });
    expect(volver).toHaveAttribute("href", `/unidades${consulta}`);

    await user.click(volver);

    expect(await screen.findByRole("table", { name: "Unidades funcionales" })).toBeVisible();
    expect(window.location.pathname).toBe("/unidades");
    expect(window.location.search).toBe(consulta);
    expect(httpMock).toHaveBeenCalledTimes(1);
    const [input, options] = httpMock.mock.calls[0];
    const url = new URL(String(input), window.location.origin);
    expect(url.pathname).toBe("/api/unidades");
    expect(Object.fromEntries(url.searchParams)).toEqual(Object.fromEntries(new URLSearchParams(consulta)));
    expect(options?.method ?? "GET").toBe("GET");
  });

  it("permite guardar con Enter y conserva la consulta del listado", async () => {
    const user = userEvent.setup();
    abrirAlta(consulta);
    const { piso, consorcio } = campos();
    await user.type(piso, "4° B");
    await user.type(consorcio, "2");

    await user.keyboard("{Enter}");

    await waitFor(() => expect(altasEnviadas()).toHaveLength(1));
    comprobarEnvio();
    await comprobarCreacion();
    expect(window.location.search).toBe(consulta);
  });

  it("muestra que está guardando y espera la respuesta de la API antes de confirmar el éxito", async () => {
    const user = userEvent.setup();
    let resolver!: (response: Response) => void;
    httpMock.mockReturnValueOnce(new Promise<Response>((resolve) => { resolver = resolve; }));
    abrirAlta(consulta);
    await completarFormulario(user);

    await enviarFormulario(user);

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("status")).toHaveTextContent(/guardando/i);
    expect(screen.queryByText(/unidad funcional creada correctamente/i)).not.toBeInTheDocument();
    comprobarBorrador();

    await act(async () => { resolver(respuestaAlta()); });

    await comprobarCreacion();
  });

  it("bloquea el botón y evita otro POST mientras el primer envío sigue pendiente", async () => {
    const user = userEvent.setup();
    let resolver!: (response: Response) => void;
    httpMock.mockReturnValueOnce(new Promise<Response>((resolve) => { resolver = resolve; }));
    abrirAlta();
    await completarFormulario(user);

    await enviarFormulario(user);

    await waitFor(() => expect(httpMock).toHaveBeenCalledTimes(1));
    const guardar = screen.getByRole("button", { name: /guardar unidad|guardando/i });
    expect(guardar).toBeDisabled();
    await user.click(guardar);
    await user.keyboard("{Enter}");
    expect(httpMock).toHaveBeenCalledTimes(1);

    await act(async () => { resolver(respuestaAlta()); });

    await comprobarCreacion();
    expect(altasEnviadas()).toHaveLength(1);
  });

  it("muestra el mensaje y los detalles de validación de la API sin perder el borrador", async () => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(Response.json({ success: false, error: {
      code: "VALIDATION_ERROR",
      message: "Los datos enviados no son válidos",
      details: [{ path: ["consorcio_id"], message: "El ID de consorcio debe ser un entero seguro positivo" }],
    } }, { status: 400 }));
    abrirAlta(consulta);
    await completarFormulario(user);

    await enviarFormulario(user);

    const error = await screen.findByRole("alert");
    expect(error).toHaveTextContent("Los datos enviados no son válidos");
    expect(error).toHaveTextContent("El ID de consorcio debe ser un entero seguro positivo");
    comprobarBorrador();
    expect(screen.getByRole("button", { name: "Guardar unidad" })).toBeEnabled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it.each([
    { status: 404, code: "NOT_FOUND", message: "Consorcio no encontrado", consorcio: "999" },
    { status: 500, code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor", consorcio: "2" },
  ])("muestra el error HTTP $status y conserva los datos para corregirlos o reintentar", async ({ status, code, message, consorcio }) => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(Response.json({ success: false, error: { code, message } }, { status }));
    abrirAlta(consulta);
    await completarFormulario(user, consorcio);

    await enviarFormulario(user);

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    comprobarBorrador(Number(consorcio));
    expect(screen.getByRole("button", { name: "Guardar unidad" })).toBeEnabled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("muestra un error de conexión en español y mantiene el borrador", async () => {
    const user = userEvent.setup();
    httpMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    abrirAlta(consulta);
    await completarFormulario(user);

    await enviarFormulario(user);

    const error = await screen.findByRole("alert");
    expect(error).toHaveTextContent(/no se pudo (crear|guardar)/i);
    expect(error).not.toHaveTextContent("Failed to fetch");
    comprobarBorrador();
    expect(screen.getByRole("button", { name: "Guardar unidad" })).toBeEnabled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("permite corregir el consorcio después de un 404 y guarda los datos corregidos", async () => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(Response.json({ success: false, error: {
      code: "NOT_FOUND", message: "Consorcio no encontrado",
    } }, { status: 404 }));
    abrirAlta(consulta);
    await completarFormulario(user, "999");
    await enviarFormulario(user);
    expect(await screen.findByRole("alert")).toHaveTextContent("Consorcio no encontrado");
    comprobarBorrador(999);

    await user.clear(campos().consorcio);
    await user.type(campos().consorcio, "2");
    await enviarFormulario(user);

    await comprobarCreacion();
    expect(altasEnviadas()).toHaveLength(2);
    comprobarEnvio({ ...datos, consorcio_id: 999 });
    comprobarEnvio(datos, 1);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("permite reintentar el mismo borrador tras un fallo de red y retira el error al guardar", async () => {
    const user = userEvent.setup();
    httpMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    abrirAlta(consulta);
    await completarFormulario(user);
    await enviarFormulario(user);
    expect(await screen.findByRole("alert")).toBeVisible();
    comprobarBorrador();

    await enviarFormulario(user);

    await comprobarCreacion();
    expect(altasEnviadas()).toHaveLength(2);
    comprobarEnvio();
    comprobarEnvio(datos, 1);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it.each([
    { caso: "nulo", data: null },
    { caso: "con solo el ID", data: { id: 7 } },
  ])("conserva el borrador y permite reintentar tras un 201 $caso", async ({ data }) => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(Response.json({ success: true, data }, { status: 201 }));
    abrirAlta(consulta);
    await completarFormulario(user);

    await enviarFormulario(user);

    expect(await screen.findByRole("alert")).toHaveTextContent(/respuesta inválida/i);
    comprobarBorrador();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    await enviarFormulario(user);

    await comprobarCreacion();
    expect(altasEnviadas()).toHaveLength(2);
    comprobarEnvio(datos, 1);
  });

  it("informa el fallo sin perder el borrador si la respuesta 201 no es JSON válido", async () => {
    const user = userEvent.setup();
    httpMock.mockResolvedValueOnce(new Response('{"success":true,"data":', {
      status: 201, headers: { "Content-Type": "application/json" },
    }));
    abrirAlta(consulta);
    await completarFormulario(user);

    await enviarFormulario(user);

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudo (crear|guardar)/i);
    comprobarBorrador();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it.each([
    { id: 7, search: "" },
    { id: 42, search: consulta },
  ])("abre el detalle del ID $id devuelto al crear y vuelve a consultar el listado conservando su URL", async ({ id, search }) => {
    const user = userEvent.setup();
    const creada = { id, ...datos };
    const page = search ? 2 : 1;
    const limit = search ? 2 : 10;
    httpMock.mockImplementation(async (input, options) => {
      const url = new URL(String(input), window.location.origin);
      const metodo = options?.method ?? "GET";
      if (url.pathname === "/api/unidades" && metodo === "POST") {
        return Response.json({ success: true, data: creada }, { status: 201 });
      }
      if (url.pathname === `/api/unidades/${id}` && metodo === "GET") {
        return Response.json({ success: true, data: creada });
      }
      if (url.pathname === "/api/unidades" && metodo === "GET") {
        return Response.json({
          success: true,
          data: { data: [creada], meta: { page, limit, total: search ? 3 : 1, totalPages: page } },
        });
      }
      throw new Error(`Petición no prevista: ${metodo} ${url.href}`);
    });
    abrirAlta(search);
    await completarFormulario(user);

    await enviarFormulario(user);

    await comprobarCreacion(id);
    const detalle = await screen.findByRole("region", { name: "Datos de la unidad funcional" });
    for (const valor of [String(id), creada.piso_dpto, String(creada.consorcio_id)]) {
      expect(within(detalle).getByText(valor, { exact: true })).toBeVisible();
    }
    expect(window.location.search).toBe(search);
    expect(httpMock.mock.calls.map(([input, options]) => `${options?.method ?? "GET"} ${new URL(String(input), window.location.origin).pathname}`))
      .toEqual(["POST /api/unidades", `GET /api/unidades/${id}`]);
    comprobarEnvio();
    expect(screen.getByRole("link", { name: "Editar unidad" })).toHaveAttribute("href", `/unidades/${id}/editar${search}`);
    const volver = screen.getByRole("link", { name: "Volver al listado" });
    expect(volver).toHaveAttribute("href", `/unidades${search}`);

    await user.click(volver);

    const tabla = await screen.findByRole("table", { name: "Unidades funcionales" });
    expect(within(tabla).getByRole("link", { name: creada.piso_dpto })).toBeVisible();
    expect(window.location.pathname).toBe("/unidades");
    expect(window.location.search).toBe(search);
    expect(httpMock).toHaveBeenCalledTimes(3);
    const [input, options] = httpMock.mock.calls[2];
    const url = new URL(String(input), window.location.origin);
    expect(url.pathname).toBe("/api/unidades");
    expect(options?.method ?? "GET").toBe("GET");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      page: String(page), limit: String(limit), sortBy: "id", order: "asc",
      ...Object.fromEntries(new URLSearchParams(search)),
    });
    expect(screen.queryByText("Unidad funcional creada correctamente.")).not.toBeInTheDocument();
    expect(altasEnviadas()).toHaveLength(1);
  });

  it("permanece en Inicio si el POST responde exitosamente después de abandonar el alta", async () => {
    const user = userEvent.setup();
    let resolver!: (response: Response) => void;
    httpMock.mockReturnValueOnce(new Promise<Response>((resolve) => { resolver = resolve; }));
    abrirAlta(consulta);
    await completarFormulario(user);
    await enviarFormulario(user);
    await waitFor(() => expect(altasEnviadas()).toHaveLength(1));

    await user.click(screen.getByRole("link", { name: "Inicio" }));

    expect(window.location.pathname).toBe("/");
    expect(screen.getByRole("heading", { name: "Civitas", level: 1 })).toBeVisible();

    await act(async () => { resolver(respuestaAlta()); });

    expect(window.location.pathname).toBe("/");
    expect(screen.getByRole("heading", { name: "Civitas", level: 1 })).toBeVisible();
    expect(screen.queryByText("Unidad funcional creada correctamente.")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(httpMock).toHaveBeenCalledTimes(1);
    comprobarEnvio();
  });

  it.each([
    { caso: "un éxito", respuesta: () => respuestaAlta() },
    { caso: "un error", respuesta: () => Response.json({ success: false, error: {
      code: "INTERNAL_SERVER_ERROR", message: "Error interno del servidor",
    } }, { status: 500 }) },
  ])("conserva el nuevo borrador y permite guardarlo si el POST anterior devuelve $caso", async ({ respuesta }) => {
    const user = userEvent.setup();
    let resolverAnterior!: (response: Response) => void;
    httpMock.mockReturnValueOnce(new Promise<Response>((resolve) => { resolverAnterior = resolve; }));
    abrirAlta(consulta);
    await completarFormulario(user);
    await enviarFormulario(user);
    await waitFor(() => expect(altasEnviadas()).toHaveLength(1));
    await user.click(screen.getByRole("link", { name: "Inicio" }));

    act(() => window.history.back());

    const form = await screen.findByRole("form", { name: "Nueva unidad funcional" });
    const piso = within(form).getByRole("textbox", { name: "Piso y departamento" });
    const consorcio = within(form).getByRole("spinbutton", { name: "ID de consorcio" });
    const nuevoBorrador = { piso_dpto: "Nuevo borrador", consorcio_id: 1 };
    await user.type(piso, nuevoBorrador.piso_dpto);
    await user.type(consorcio, String(nuevoBorrador.consorcio_id));

    await act(async () => { resolverAnterior(respuesta()); });

    expect(window.location.pathname).toBe("/unidades/nueva");
    expect(window.location.search).toBe(consulta);
    expect(screen.getByRole("form", { name: "Nueva unidad funcional" })).toBeVisible();
    expect(piso).toHaveValue(nuevoBorrador.piso_dpto);
    expect(consorcio).toHaveValue(nuevoBorrador.consorcio_id);
    expect(screen.getByRole("button", { name: "Guardar unidad" })).toBeEnabled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(httpMock).toHaveBeenCalledTimes(1);

    await enviarFormulario(user);

    await comprobarCreacion();
    expect(altasEnviadas()).toHaveLength(2);
    comprobarEnvio();
    comprobarEnvio(nuevoBorrador, 1);
  });
});
