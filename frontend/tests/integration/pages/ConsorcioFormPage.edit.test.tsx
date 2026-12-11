import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const consorcio = {
  id: 1,
  nombre: "Edificio Rivadavia",
  calle: "Av. Rivadavia",
  numero: 4500,
  ciudad: "Buenos Aires",
};

const httpMock = vi.fn<PeticionHttpSimulada>();

function abrirEdicion(ruta = "/consorcios/1/editar?page=2&limit=5") {
  window.history.replaceState(null, "", ruta);
  render(<App />);
}

function instalarRespuestaConsorcio() {
  httpMock.mockImplementation(async (input, opciones) => {
    const ruta = new URL(String(input), window.location.origin).pathname;
    if (ruta === "/api/consorcios/1" && opciones?.method === "GET") {
      return Response.json({ success: true, data: consorcio });
    }
    throw new Error(`Petición no prevista: ${ruta} ${opciones?.method}`);
  });
}

function simularEdicionExitosa(actualizado: typeof consorcio) {
  let patchConfirmado = false;
  httpMock.mockImplementation(async (input, opciones) => {
    const ruta = new URL(String(input), window.location.origin).pathname;
    if (ruta === "/api/consorcios/1" && opciones?.method === "GET") {
      return Response.json({ success: true, data: patchConfirmado ? actualizado : consorcio });
    }
    if (ruta === "/api/consorcios/1" && opciones?.method === "PATCH") {
      patchConfirmado = true;
      return Response.json({ success: true, data: actualizado });
    }
    throw new Error(`Petición no prevista: ${ruta} ${opciones?.method}`);
  });
}

describe("Edición de Consorcio", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    instalarRespuestaConsorcio();
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("no envía un PATCH si ningún campo cambió", async () => {
    const user = userEvent.setup();
    abrirEdicion();

    const formulario = await screen.findByRole("form", { name: "Editar consorcio" });
    expect(within(formulario).getByRole("textbox", { name: "Nombre" })).toHaveValue(consorcio.nombre);
    expect(within(formulario).getByRole("textbox", { name: "Calle" })).toHaveValue(consorcio.calle);
    expect(within(formulario).getByRole("spinbutton", { name: "Número" })).toHaveValue(consorcio.numero);
    expect(within(formulario).getByRole("textbox", { name: "Ciudad" })).toHaveValue(consorcio.ciudad);
    await user.click(within(formulario).getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByRole("status")).toHaveTextContent(/no hay cambios para guardar/i);
    expect(httpMock.mock.calls.filter(([, opciones]) => opciones?.method === "PATCH")).toHaveLength(0);
  });

  it.each(["1", "9999"])("permite cambiar el número al límite válido %s", async (numero) => {
    const user = userEvent.setup();
    const actualizado = { ...consorcio, numero: Number(numero) };
    simularEdicionExitosa(actualizado);
    abrirEdicion();

    const formulario = await screen.findByRole("form", { name: "Editar consorcio" });
    const campoNumero = within(formulario).getByRole("spinbutton", { name: "Número" });
    await user.clear(campoNumero);
    await user.type(campoNumero, numero);

    expect(campoNumero).toHaveAttribute("min", "1");
    expect(campoNumero).toHaveAttribute("max", "9999");
    expect(campoNumero).toHaveAttribute("step", "1");
    await user.click(within(formulario).getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByText("Consorcio actualizado correctamente.")).toBeVisible();
    expect(await screen.findByRole("heading", { name: "Datos del consorcio" })).toBeVisible();
    expect(screen.getByText("Número", { selector: "dt" }).nextElementSibling)
      .toHaveTextContent(String(actualizado.numero));
    const llamadaPatch = httpMock.mock.calls.find(([, opciones]) => opciones?.method === "PATCH");
    expect(llamadaPatch).toBeDefined();
    expect(new URL(String(llamadaPatch?.[0]), window.location.origin).pathname).toBe("/api/consorcios/1");
    expect(JSON.parse(String(llamadaPatch?.[1]?.body))).toEqual({ numero: Number(numero) });
  });

  it.each([
    { caso: "cero", numero: "0" },
    { caso: "un número negativo", numero: "-1" },
    { caso: "un decimal", numero: "1.5" },
    { caso: "un número superior al máximo", numero: "10000" },
  ])("no valida $caso en la edición", async ({ numero }) => {
    const user = userEvent.setup();
    abrirEdicion();

    const formulario = await screen.findByRole("form", { name: "Editar consorcio" });
    const campoNumero = within(formulario).getByRole("spinbutton", { name: "Número" });
    await user.clear(campoNumero);
    await user.type(campoNumero, numero);
    await user.click(within(formulario).getByRole("button", { name: "Guardar cambios" }));

    expect(campoNumero).toBeInvalid();
    expect(httpMock.mock.calls.every(([, opciones]) => opciones?.method === "GET")).toBe(true);
  });

  it.each([
    {
      caso: "error de validación 400",
      respuesta: Response.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: "Datos inválidos" } },
        { status: 400 },
      ),
    },
    {
      caso: "consorcio inexistente 404",
      respuesta: Response.json(
        { success: false, error: { code: "NOT_FOUND", message: "Consorcio no encontrado" } },
        { status: 404 },
      ),
    },
    { caso: "error de red", respuesta: undefined },
  ])("conserva el borrador ante un $caso", async ({ respuesta }) => {
    const user = userEvent.setup();
    httpMock.mockImplementation(async (input, opciones) => {
      const ruta = new URL(String(input), window.location.origin).pathname;
      if (ruta === "/api/consorcios/1" && opciones?.method === "GET") {
        return Response.json({ success: true, data: consorcio });
      }
      if (ruta === "/api/consorcios/1" && opciones?.method === "PATCH") {
        if (!respuesta) throw new TypeError("Failed to fetch");
        return respuesta;
      }
      throw new Error(`Petición no prevista: ${ruta} ${opciones?.method}`);
    });
    abrirEdicion();
    const formulario = await screen.findByRole("form", { name: "Editar consorcio" });
    const campoNombre = within(formulario).getByRole("textbox", { name: "Nombre" });
    await user.clear(campoNombre);
    await user.type(campoNombre, "Edificio actualizado");

    await user.click(within(formulario).getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByRole("alert")).toBeVisible();
    expect(campoNombre).toHaveValue("Edificio actualizado");
    expect(within(formulario).getByRole("textbox", { name: "Calle" })).toHaveValue(consorcio.calle);
    expect(window.location.pathname).toBe("/consorcios/1/editar");
    expect(screen.queryByText(/Consorcio actualizado correctamente/i)).not.toBeInTheDocument();
  });

  it("permite reintentar el PATCH después de un error", async () => {
    const user = userEvent.setup();
    const actualizado = { ...consorcio, ciudad: "Rosario" };
    let intentos = 0;
    httpMock.mockImplementation(async (input, opciones) => {
      const ruta = new URL(String(input), window.location.origin).pathname;
      if (ruta === "/api/consorcios/1" && opciones?.method === "GET") {
        return Response.json({ success: true, data: intentos > 1 ? actualizado : consorcio });
      }
      if (ruta === "/api/consorcios/1" && opciones?.method === "PATCH") {
        intentos += 1;
        if (intentos === 1) {
          return Response.json(
            { success: false, error: { code: "VALIDATION_ERROR", message: "Datos rechazados" } },
            { status: 400 },
          );
        }
        return Response.json({ success: true, data: actualizado });
      }
      throw new Error(`Petición no prevista: ${ruta} ${opciones?.method}`);
    });
    abrirEdicion();
    const formulario = await screen.findByRole("form", { name: "Editar consorcio" });
    const campoCiudad = within(formulario).getByRole("textbox", { name: "Ciudad" });
    await user.clear(campoCiudad);
    await user.type(campoCiudad, actualizado.ciudad);

    await user.click(within(formulario).getByRole("button", { name: "Guardar cambios" }));
    expect(await screen.findByRole("alert")).toBeVisible();
    expect(campoCiudad).toHaveValue(actualizado.ciudad);

    await user.click(within(formulario).getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByText("Consorcio actualizado correctamente.")).toBeVisible();
    expect(intentos).toBe(2);
  });

  it("impide PATCH duplicados mientras espera la respuesta", async () => {
    const user = userEvent.setup();
    const actualizado = { ...consorcio, nombre: "Edificio nuevo" };
    let resolver: ((respuesta: Response) => void) | undefined;
    httpMock.mockImplementation(async (input, opciones) => {
      const ruta = new URL(String(input), window.location.origin).pathname;
      if (ruta === "/api/consorcios/1" && opciones?.method === "GET") {
        return Response.json({ success: true, data: consorcio });
      }
      if (ruta === "/api/consorcios/1" && opciones?.method === "PATCH") {
        return new Promise<Response>((resolve) => {
          resolver = resolve;
        });
      }
      throw new Error(`Petición no prevista: ${ruta} ${opciones?.method}`);
    });
    abrirEdicion();
    const formulario = await screen.findByRole("form", { name: "Editar consorcio" });
    const campoNombre = within(formulario).getByRole("textbox", { name: "Nombre" });
    await user.clear(campoNombre);
    await user.type(campoNombre, actualizado.nombre);

    await user.click(within(formulario).getByRole("button", { name: "Guardar cambios" }));
    expect(screen.getByRole("button", { name: "Guardando…" })).toBeDisabled();
    fireEvent.submit(formulario);
    expect(httpMock.mock.calls.filter(([, opciones]) => opciones?.method === "PATCH")).toHaveLength(1);

    await act(async () => {
      resolver?.(Response.json({ success: true, data: actualizado }));
    });
    expect(await screen.findByText("Consorcio actualizado correctamente.")).toBeVisible();
  });

  it("no consulta la API para un ID inválido", async () => {
    abrirEdicion("/consorcios/abc/editar");

    expect(await screen.findByRole("alert")).toHaveTextContent(/id de consorcio inválido/i);
    expect(screen.queryByRole("form", { name: "Editar consorcio" })).not.toBeInTheDocument();
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("no muestra el formulario si el consorcio no existe", async () => {
    httpMock.mockResolvedValueOnce(Response.json(
      { success: false, error: { code: "NOT_FOUND", message: "Consorcio no encontrado" } },
      { status: 404 },
    ));

    abrirEdicion("/consorcios/999/editar");

    expect(await screen.findByRole("alert")).toHaveTextContent(/consorcio no encontrado/i);
    expect(screen.queryByRole("form", { name: "Editar consorcio" })).not.toBeInTheDocument();
  });

  it("permite reintentar una carga fallida", async () => {
    const user = userEvent.setup();
    httpMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    abrirEdicion();

    expect(await screen.findByRole("alert")).toHaveTextContent(/no se pudo cargar el consorcio/i);
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByRole("form", { name: "Editar consorcio" })).toBeVisible();
  });

  it("cancelar descarta el borrador y vuelve al detalle conservando la consulta", async () => {
    const user = userEvent.setup();
    abrirEdicion();
    const formulario = await screen.findByRole("form", { name: "Editar consorcio" });

    await user.clear(within(formulario).getByRole("textbox", { name: "Nombre" }));
    await user.type(within(formulario).getByRole("textbox", { name: "Nombre" }), "Cambio temporal");
    await user.click(within(formulario).getByRole("link", { name: "Cancelar" }));

    expect(await screen.findByRole("heading", { name: "Detalle de consorcio" })).toBeVisible();
    expect(window.location.pathname).toBe("/consorcios/1");
    expect(window.location.search).toBe("?page=2&limit=5");
    expect(httpMock.mock.calls.every(([, opciones]) => opciones?.method === "GET")).toBe(true);
  });
});
