import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";

const fetchMock = vi.fn<typeof fetch>();
const consulta = "?piso_dpto=B&consorcio_id=2&page=2&limit=2&sortBy=id&order=desc";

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
    validar: within(form).getByRole("button", { name: "Validar datos" }),
  };
}

describe("Alta navegable de Unidad Funcional", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    fetchMock.mockReset();
    fetchMock.mockRejectedValue(new Error("El alta todavía no debe consultar ni escribir en la API"));
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("presenta un formulario accesible con los dos campos vacíos y obligatorios, sin ingresar el ID de la unidad", () => {
    abrirAlta(consulta);

    const { form, piso, consorcio, validar } = campos();
    expect(form).toBeVisible();
    expect(piso).toHaveValue("");
    expect(piso).toBeRequired();
    expect(piso).toHaveAttribute("name", "piso_dpto");
    expect(consorcio).toHaveDisplayValue("");
    expect(consorcio).toBeRequired();
    expect(consorcio).toHaveAttribute("name", "consorcio_id");
    expect(within(form).getAllByRole("textbox")).toHaveLength(1);
    expect(within(form).getAllByRole("spinbutton")).toHaveLength(1);
    expect(validar).toBeVisible();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("informa desde el inicio que el guardado está pendiente y no ofrece guardar ni consulta la API", () => {
    abrirAlta();

    expect(screen.getByText(/guardado.*pendiente/i)).toBeVisible();
    expect(screen.queryByRole("button", { name: /guardar|crear unidad/i })).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rechaza la validación cuando ambos campos están vacíos", async () => {
    const user = userEvent.setup();
    abrirAlta();
    const { piso, consorcio, validar } = campos();

    await user.click(validar);

    expect(piso).toBeInvalid();
    expect(consorcio).toBeInvalid();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("exige piso y departamento aunque el consorcio sea válido", async () => {
    const user = userEvent.setup();
    abrirAlta();
    const { piso, consorcio, validar } = campos();
    await user.type(consorcio, "2");

    await user.click(validar);

    expect(piso).toBeInvalid();
    expect(consorcio).toBeValid();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("exige el consorcio aunque piso y departamento sean válidos", async () => {
    const user = userEvent.setup();
    abrirAlta();
    const { piso, consorcio, validar } = campos();
    await user.type(piso, "4° B");

    await user.click(validar);

    expect(piso).toBeValid();
    expect(consorcio).toBeInvalid();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rechaza piso y departamento compuestos solamente por espacios", async () => {
    const user = userEvent.setup();
    abrirAlta();
    const { piso, consorcio, validar } = campos();
    await user.type(piso, "   ");
    await user.type(consorcio, "2");

    await user.click(validar);

    expect(piso).toBeInvalid();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("limita a 20 caracteres el piso y departamento incluso al pegar texto", async () => {
    const user = userEvent.setup();
    abrirAlta();
    const { piso } = campos();

    await user.click(piso);
    await user.paste("A".repeat(21));

    expect(piso).toHaveAttribute("maxlength", "20");
    expect(piso).toHaveValue("A".repeat(20));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    { caso: "cero", valor: "0" },
    { caso: "negativo", valor: "-1" },
    { caso: "decimal", valor: "1.5" },
    { caso: "fuera del rango entero seguro", valor: "9007199254740992" },
  ])("rechaza un ID de consorcio $caso", async ({ valor }) => {
    const user = userEvent.setup();
    abrirAlta();
    const { piso, consorcio, validar } = campos();
    await user.type(piso, "4° B");
    await user.type(consorcio, valor);

    await user.click(validar);

    expect(consorcio).toBeInvalid();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    { caso: "habituales", piso: "4° B", consorcio: "2" },
    { caso: "en los límites admitidos", piso: "A".repeat(20), consorcio: String(Number.MAX_SAFE_INTEGER) },
  ])("valida datos $caso sin guardarlos ni cambiar de pantalla", async ({ piso: texto, consorcio: id }) => {
    const user = userEvent.setup();
    abrirAlta(consulta);
    const { piso, consorcio, validar } = campos();
    await user.type(piso, texto);
    await user.type(consorcio, id);

    await user.click(validar);

    expect(piso).toBeValid();
    expect(consorcio).toBeValid();
    const mensaje = await screen.findByRole("status");
    expect(mensaje).toHaveTextContent(/datos válidos/i);
    expect(mensaje).toHaveTextContent(/no se guard|sin guardar|guardado.*pendiente/i);
    expect(piso).toHaveValue(texto);
    expect(consorcio).toHaveValue(Number(id));
    expect(window.location.pathname).toBe("/unidades/nueva");
    expect(window.location.search).toBe(consulta);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("permite corregir un piso compuesto solo por espacios y volver a validar", async () => {
    const user = userEvent.setup();
    abrirAlta();
    const { piso, consorcio, validar } = campos();
    await user.type(piso, "   ");
    await user.type(consorcio, "2");
    await user.click(validar);
    expect(piso).toBeInvalid();

    await user.clear(piso);
    await user.type(piso, "PB C");
    await user.click(validar);

    expect(piso).toBeValid();
    expect(await screen.findByRole("status")).toHaveTextContent(/datos válidos/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("vuelve al listado con la consulta original sin guardar el borrador", async () => {
    const user = userEvent.setup();
    abrirAlta(consulta);
    const { piso, consorcio } = campos();
    await user.type(piso, "PB C");
    await user.type(consorcio, "3");
    expect(fetchMock).not.toHaveBeenCalled();
    fetchMock.mockImplementation(async (input, options) => {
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
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [input, options] = fetchMock.mock.calls[0];
    const url = new URL(String(input), window.location.origin);
    expect(url.pathname).toBe("/api/unidades");
    expect(Object.fromEntries(url.searchParams)).toEqual(Object.fromEntries(new URLSearchParams(consulta)));
    expect(options?.method ?? "GET").toBe("GET");
  });

  it("valida con Enter sin hacer un envío nativo ni una petición de escritura", async () => {
    const user = userEvent.setup();
    abrirAlta(consulta);
    const { piso, consorcio } = campos();
    await user.type(piso, "4° B");
    await user.type(consorcio, "2");

    await user.keyboard("{Enter}");

    expect(await screen.findByRole("status")).toHaveTextContent(/datos válidos/i);
    expect(window.location.pathname).toBe("/unidades/nueva");
    expect(window.location.search).toBe(consulta);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
