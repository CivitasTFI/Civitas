import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../src/App";
import { instalarMockHttpClient, type PeticionHttpSimulada } from "../../utils/helpers-compartidos/mock-http-client";

const httpMock = vi.fn<PeticionHttpSimulada>();

function respuestaPaginada() {
  return Response.json({
    success: true,
    data: {
      data: [
        { id: 1, nombre: "Edificio Rivadavia", calle: "Av. Rivadavia", numero: 4500, ciudad: "Buenos Aires" },
        { id: 2, nombre: "Torre Palermo", calle: "Av. Santa Fe", numero: 3200, ciudad: "Buenos Aires" },
      ],
      meta: { page: 2, limit: 2, total: 5, totalPages: 3 },
    },
  });
}

function parametrosUltimaConsulta() {
  const ultima = httpMock.mock.calls[httpMock.mock.calls.length - 1];
  return new URL(String(ultima[0]), window.location.origin).searchParams;
}

describe("Paginación de Consorcios", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    vi.stubEnv("DEV", true);
    vi.stubEnv("PROD", false);
    httpMock.mockReset();
    httpMock.mockResolvedValue(respuestaPaginada());
    instalarMockHttpClient(httpMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("muestra los totales y consulta la página seleccionada", async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, "", "/consorcios?page=2&limit=2");
    render(<App />);

    const paginacion = await screen.findByRole("navigation", { name: "Paginación de resultados" });
    expect(paginacion).toHaveTextContent("Mostrando 3–4 de 5 registros");
    expect(paginacion).toHaveTextContent("2 de 3");
    expect(parametrosUltimaConsulta().get("page")).toBe("2");
    expect(parametrosUltimaConsulta().get("limit")).toBe("2");

    await user.click(screen.getByRole("button", { name: "Siguiente" }));

    await waitFor(() => expect(window.location.search).toContain("page=3"));
    await waitFor(() => expect(parametrosUltimaConsulta().get("page")).toBe("3"));
    expect(parametrosUltimaConsulta().get("limit")).toBe("2");
  });

  it("al cambiar el límite vuelve a la página 1", async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, "", "/consorcios?page=2&limit=2");
    render(<App />);

    await screen.findByRole("navigation", { name: "Paginación de resultados" });
    await user.selectOptions(screen.getByRole("combobox", { name: "Por página:" }), "5");

    await waitFor(() => expect(window.location.search).toContain("page=1"));
    await waitFor(() => expect(parametrosUltimaConsulta().get("limit")).toBe("5"));
    expect(parametrosUltimaConsulta().get("page")).toBe("1");
  });
});
