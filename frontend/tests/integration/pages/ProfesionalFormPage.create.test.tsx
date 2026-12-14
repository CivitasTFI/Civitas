
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const consulta = "?nombre=ana&page=2&limit=2&sortBy=id&order=desc";

const datos = {
  nombre: "Laura",
  apellido: "Fernández",
  dni: "35111222",
  email: "laura@civitas.test",
  telefono: "2914556677",
  matricula: "445566",
  especialidad: "Gasista",
};

const profesionalCreado = { id: 12, ...datos, telefono: datos.telefono };

const httpMock = vi.fn<PeticionHttpSimulada>();

function abrirAlta(search = consulta) {
  window.history.replaceState(null, "", `/profesionales/nueva${search}`);
  render(<App />);
}

function formulario() {
  return screen.getByRole("form", { name: "Nuevo profesional" });
}

async function completar(user: ReturnType<typeof userEvent.setup>) {
  const form = formulario();

  await user.type(within(form).getByRole("textbox", { name: "Nombre" }), datos.nombre);
  await user.type(within(form).getByRole("textbox", { name: "Apellido" }), datos.apellido);
  await user.type(within(form).getByRole("textbox", { name: "DNI" }), datos.dni);
  await user.type(within(form).getByRole("textbox", { name: "Email" }), datos.email);
  await user.type(within(form).getByRole("textbox", { name: "Teléfono" }), datos.telefono);
  await user.type(within(form).getByRole("textbox", { name: "Matrícula" }), datos.matricula);
  await user.type(within(form).getByRole("textbox", { name: "Especialidad" }), datos.especialidad);
}

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  vi.stubEnv("DEV", true);
  vi.stubEnv("PROD", false);
  httpMock.mockReset();

  httpMock.mockImplementation(async (input, options) => {
    const url = String(input);
    const metodo = options?.method ?? "GET";

    if (url === "/api/profesionales" && metodo === "POST") {
      return Response.json({ success: true, data: profesionalCreado }, { status: 201 });
    }

    if (url === `/api/profesionales/${profesionalCreado.id}` && metodo === "GET") {
      return Response.json({ success: true, data: profesionalCreado });
    }

    if (url === "/api/profesionales" && metodo === "GET") {
      return Response.json({
        success: true,
        data: { data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } },
      });
    }

    throw new Error(`Petición no prevista: ${url} ${metodo}`);
  });

  instalarMockHttpClient(httpMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Alta de Profesional", () => {
  it("no llama a la API al montar el alta", () => {
    abrirAlta();

    expect(formulario()).toBeVisible();
    expect(httpMock).not.toHaveBeenCalled();
  });

  it("envía POST con el cuerpo del formulario y navega al detalle", async () => {
    const user = userEvent.setup();
    abrirAlta();

    await completar(user);

    await user.click(
      within(formulario()).getByRole("button", { name: "Guardar profesional" }),
    );

    await waitFor(() => {
      expect(window.location.pathname).toBe(`/profesionales/${profesionalCreado.id}`);
    });

    const post = httpMock.mock.calls.find(([, options]) => options?.method === "POST");

    expect(post).toBeDefined();
    expect(JSON.parse(String(post![1]?.body))).toEqual({
      nombre: datos.nombre,
      apellido: datos.apellido,
      dni: datos.dni,
      email: datos.email,
      telefono: datos.telefono,
      matricula: datos.matricula,
      especialidad: datos.especialidad,
    });
  });
});