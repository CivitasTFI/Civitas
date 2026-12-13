import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const httpMock = vi.fn<PeticionHttpSimulada>();

function abrirAlta(ruta = "/consorcios/nuevo") {
  window.history.replaceState(null, "", ruta);
  render(<App />);
}

async function completarFormulario(user: ReturnType<typeof userEvent.setup>, numero = "4501") {
  const formulario = screen.getByRole("form", { name: "Nuevo consorcio" });
  await user.type(within(formulario).getByRole("textbox", { name: "Nombre" }), "Torre Sol");
  await user.type(within(formulario).getByRole("textbox", { name: "Calle" }), "Av. Mitre");
  await user.type(within(formulario).getByRole("spinbutton", { name: "Número" }), numero);
  await user.type(within(formulario).getByRole("textbox", { name: "Ciudad" }), "Buenos Aires");
  return formulario;
}

const crearDatosConsorcio = (numero: number, id = 3) => ({
  id,
  nombre: "Torre Sol",
  calle: "Av. Mitre",
  numero,
  ciudad: "Buenos Aires",
});

function simularAltaExitosa(consorcio: ReturnType<typeof crearDatosConsorcio>) {
  httpMock.mockImplementation(async (input, opciones) => {
    const ruta = new URL(String(input), window.location.origin).pathname;
    if (ruta === "/api/consorcios" && opciones?.method === "POST") {
      return Response.json({ success: true, data: consorcio }, { status: 201 });
    }
    if (ruta === `/api/consorcios/${consorcio.id}` && opciones?.method === "GET") {
      return Response.json({ success: true, data: consorcio });
    }
    throw new Error(`Petición no prevista: ${ruta} ${opciones?.method}`);
  });
}

describe("Alta de Consorcio", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("muestra el formulario vacío sin consultar la API", async () => {
    abrirAlta("/consorcios/nuevo?nombre=rivadavia&page=2&limit=5");

    const formulario = await screen.findByRole("form", { name: "Nuevo consorcio" });
    expect(within(formulario).getByRole("textbox", { name: "Nombre" })).toHaveValue("");
    expect(within(formulario).getByRole("textbox", { name: "Calle" })).toHaveValue("");
    expect(within(formulario).getByRole("spinbutton", { name: "Número" })).toHaveValue(null);
    expect(within(formulario).getByRole("textbox", { name: "Ciudad" })).toHaveValue("");
    expect(httpMock).not.toHaveBeenCalled();
  });

  it.each(["1", "9999"])("crea un consorcio con el número válido %s", async (numero) => {
    const user = userEvent.setup();
    const creado = crearDatosConsorcio(Number(numero));
    simularAltaExitosa(creado);
    abrirAlta("/consorcios/nuevo?nombre=rivadavia&page=2&limit=5");
    const formulario = await completarFormulario(user, numero);
    const campoNumero = within(formulario).getByRole("spinbutton", { name: "Número" });

    expect(campoNumero).toHaveAttribute("min", "1");
    expect(campoNumero).toHaveAttribute("max", "9999");
    expect(campoNumero).toHaveAttribute("step", "1");
    await user.click(within(formulario).getByRole("button", { name: "Guardar consorcio" }));

    expect(await screen.findByText("Consorcio creado correctamente.")).toHaveAttribute("role", "status");
    expect(await screen.findByText(creado.nombre)).toBeVisible();
    expect(window.location.pathname).toBe(`/consorcios/${creado.id}`);
    expect(window.location.search).toBe("?nombre=rivadavia&page=2&limit=5");
    const llamadaPost = httpMock.mock.calls.find(([, opciones]) => opciones?.method === "POST");
    expect(llamadaPost?.[1]?.body).toBe(JSON.stringify({
      nombre: creado.nombre,
      calle: creado.calle,
      numero: creado.numero,
      ciudad: creado.ciudad,
    }));
    expect(httpMock.mock.calls.some(([, opciones]) => opciones?.method === "GET")).toBe(true);
  });

  it.each([
    { caso: "cero", numero: "0" },
    { caso: "un número negativo", numero: "-1" },
    { caso: "un decimal", numero: "1.5" },
    { caso: "un número superior al máximo", numero: "10000" },
  ])("rechaza $caso en la validación local", async ({ numero }) => {
    const user = userEvent.setup();
    abrirAlta();
    const formulario = await completarFormulario(user, numero);
    const campoNumero = within(formulario).getByRole("spinbutton", { name: "Número" });

    await user.click(within(formulario).getByRole("button", { name: "Guardar consorcio" }));

    expect(campoNumero).toBeInvalid();
    expect(httpMock).not.toHaveBeenCalled();
  });

  it.each(["validación de la API", "error de red"])("conserva el borrador ante un %s", async (caso) => {
    const user = userEvent.setup();
    httpMock.mockImplementation(async (input, opciones) => {
      const ruta = new URL(String(input), window.location.origin).pathname;
      if (ruta === "/api/consorcios" && opciones?.method === "POST") {
        if (caso === "error de red") throw new TypeError("Failed to fetch");
        return Response.json(
          { success: false, error: { code: "VALIDATION_ERROR", message: "Número inválido" } },
          { status: 400 },
        );
      }
      throw new Error(`Petición no prevista: ${ruta} ${opciones?.method}`);
    });
    abrirAlta();
    const formulario = await completarFormulario(user);

    await user.click(within(formulario).getByRole("button", { name: "Guardar consorcio" }));

    expect(await screen.findByRole("alert")).toBeVisible();
    expect(within(formulario).getByRole("textbox", { name: "Nombre" })).toHaveValue("Torre Sol");
    expect(within(formulario).getByRole("textbox", { name: "Calle" })).toHaveValue("Av. Mitre");
    expect(within(formulario).getByRole("spinbutton", { name: "Número" })).toHaveValue(4501);
    expect(within(formulario).getByRole("textbox", { name: "Ciudad" })).toHaveValue("Buenos Aires");
    expect(screen.queryByText(/Consorcio creado correctamente/i)).not.toBeInTheDocument();
    expect(window.location.pathname).toBe("/consorcios/nuevo");
  });

  it("impide envíos duplicados mientras espera la respuesta", async () => {
    const user = userEvent.setup();
    const creado = crearDatosConsorcio(4501);
    let resolver: ((respuesta: Response) => void) | undefined;
    httpMock.mockImplementation(async (input, opciones) => {
      const ruta = new URL(String(input), window.location.origin).pathname;
      if (ruta === "/api/consorcios" && opciones?.method === "POST") {
        return new Promise<Response>((resolve) => {
          resolver = resolve;
        });
      }
      if (ruta === `/api/consorcios/${creado.id}` && opciones?.method === "GET") {
        return Response.json({ success: true, data: creado });
      }
      throw new Error(`Petición no prevista: ${ruta} ${opciones?.method}`);
    });
    abrirAlta();
    const formulario = await completarFormulario(user);

    await user.click(within(formulario).getByRole("button", { name: "Guardar consorcio" }));
    expect(screen.getByRole("button", { name: "Guardando…" })).toBeDisabled();
    fireEvent.submit(formulario);
    expect(httpMock.mock.calls.filter(([, opciones]) => opciones?.method === "POST")).toHaveLength(1);

    await act(async () => {
      resolver?.(Response.json({ success: true, data: creado }, { status: 201 }));
    });
    expect(await screen.findByText("Consorcio creado correctamente.")).toBeVisible();
  });

  it("permite reintentar después de un error de validación de la API", async () => {
    const user = userEvent.setup();
    const creado = crearDatosConsorcio(4501);
    let intentos = 0;
    httpMock.mockImplementation(async (input, opciones) => {
      const ruta = new URL(String(input), window.location.origin).pathname;
      if (ruta === "/api/consorcios" && opciones?.method === "POST") {
        intentos += 1;
        if (intentos === 1) {
          return Response.json(
            { success: false, error: { code: "VALIDATION_ERROR", message: "Datos rechazados" } },
            { status: 400 },
          );
        }
        return Response.json({ success: true, data: creado }, { status: 201 });
      }
      if (ruta === `/api/consorcios/${creado.id}` && opciones?.method === "GET") {
        return Response.json({ success: true, data: creado });
      }
      throw new Error(`Petición no prevista: ${ruta} ${opciones?.method}`);
    });
    abrirAlta();
    const formulario = await completarFormulario(user);

    await user.click(within(formulario).getByRole("button", { name: "Guardar consorcio" }));
    expect(await screen.findByRole("alert")).toBeVisible();
    expect(within(formulario).getByRole("textbox", { name: "Nombre" })).toHaveValue("Torre Sol");

    await user.click(within(formulario).getByRole("button", { name: "Guardar consorcio" }));
    expect(await screen.findByText("Consorcio creado correctamente.")).toBeVisible();
    expect(intentos).toBe(2);
  });

  it("no marca como válido un borrador con textos vacíos o solo espacios", async () => {
    const user = userEvent.setup();
    abrirAlta();
    const formulario = await screen.findByRole("form", { name: "Nuevo consorcio" });

    await user.type(within(formulario).getByRole("textbox", { name: "Nombre" }), "   ");
    await user.type(within(formulario).getByRole("textbox", { name: "Calle" }), "Mitre");
    await user.type(within(formulario).getByRole("spinbutton", { name: "Número" }), "500");
    await user.type(within(formulario).getByRole("textbox", { name: "Ciudad" }), "Rosario");
    await user.click(within(formulario).getByRole("button", { name: "Guardar consorcio" }));

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("cancelar descarta el borrador y vuelve al listado conservando la consulta", async () => {
    const user = userEvent.setup();
    abrirAlta("/consorcios/nuevo?nombre=rivadavia&page=2&limit=5");
    const formulario = await completarFormulario(user);

    await user.click(within(formulario).getByRole("link", { name: "Volver al listado" }));

    expect(window.location.pathname).toBe("/consorcios");
    expect(window.location.search).toBe("?nombre=rivadavia&page=2&limit=5");
    expect(httpMock.mock.calls.every(([, opciones]) => opciones?.method === "GET")).toBe(true);
  });
});
