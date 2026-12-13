import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const httpMock = vi.fn<PeticionHttpSimulada>();
const consorcio = {
  id: 1,
  nombre: "Edificio Rivadavia",
  calle: "Av. Rivadavia",
  numero: 4500,
  ciudad: "Buenos Aires",
};

describe("Rutas de Consorcios", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockImplementation(async (input) => {
      const ruta = new URL(String(input), window.location.origin).pathname;
      return ruta === "/api/consorcios/1"
        ? Response.json({ success: true, data: consorcio })
        : Response.json({
          success: true,
          data: { data: [consorcio], meta: { page: 1, limit: 10, total: 1, totalPages: 1 } },
        });
    });
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("abre el listado dentro del shell y marca Consorcios como sección activa", async () => {
    window.history.replaceState(null, "", "/consorcios");

    render(<App />);

    expect(await screen.findByRole("heading", { name: "Consorcios", level: 1 })).toBeVisible();
    expect(await screen.findByRole("table", { name: "Consorcios" })).toBeVisible();
    expect(screen.getByRole("banner")).toBeVisible();
    expect(screen.getByRole("contentinfo")).toBeVisible();

    const menu = screen.getByRole("navigation", { name: "Navegación principal" });
    expect(within(menu).getByRole("link", { name: "Consorcios", current: "page" })).toBeVisible();
    expect(within(menu).getAllByRole("link", { current: "page" })).toHaveLength(1);
  });

  it("mantiene Consorcios activa al entrar en el detalle", async () => {
    window.history.replaceState(null, "", "/consorcios/1?nombre=rivadavia&page=2");

    render(<App />);

    expect(await screen.findByRole("heading", { name: "Detalle de consorcio" })).toBeVisible();
    const menu = screen.getByRole("navigation", { name: "Navegación principal" });
    expect(within(menu).getByRole("link", { name: "Consorcios", current: "page" })).toBeVisible();
  });

  it("abre el detalle desde el listado y conserva los filtros y la paginación", async () => {
    const user = userEvent.setup();
    const consulta = "?nombre=rivadavia&page=2&limit=5";
    window.history.replaceState(null, "", `/consorcios${consulta}`);

    render(<App />);

    expect(await screen.findByRole("table", { name: "Consorcios" })).toBeVisible();
    const enlace = screen.getByRole("link", { name: "Edificio Rivadavia" });
    expect(enlace).toHaveAttribute("href", `/consorcios/1${consulta}`);
    await user.click(enlace);

    expect(await screen.findByRole("heading", { name: "Detalle de consorcio" })).toBeVisible();
    expect(window.location.pathname).toBe("/consorcios/1");
    expect(window.location.search).toBe(consulta);
  });

  it("permite abrir el alta desde el listado y conserva la búsqueda", async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, "", "/consorcios?nombre=rivadavia&page=2&limit=5");

    render(<App />);

    expect(await screen.findByRole("table", { name: "Consorcios" })).toBeVisible();
    const nuevo = screen.getByRole("link", { name: "Nuevo consorcio" });
    expect(nuevo).toHaveAttribute("href", "/consorcios/nuevo?nombre=rivadavia&page=2&limit=5");
    await user.click(nuevo);

    expect(await screen.findByRole("form", { name: "Nuevo consorcio" })).toBeVisible();
    expect(window.location.pathname).toBe("/consorcios/nuevo");
    expect(window.location.search).toBe("?nombre=rivadavia&page=2&limit=5");
    const menu = screen.getByRole("navigation", { name: "Navegación principal" });
    expect(within(menu).getByRole("link", { name: "Consorcios", current: "page" })).toBeVisible();
  });

  it("mantiene Consorcios activa al entrar en la edición", async () => {
    window.history.replaceState(null, "", "/consorcios/1/editar?nombre=rivadavia&page=2");

    render(<App />);

    expect(await screen.findByRole("form", { name: "Editar consorcio" })).toBeVisible();
    const menu = screen.getByRole("navigation", { name: "Navegación principal" });
    expect(within(menu).getByRole("link", { name: "Consorcios", current: "page" })).toBeVisible();
  });
});
