import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../src/App";
import { mockListadoUnidadesVacio } from "../utils/helpers-compartidos/mock-listado-unidades";

describe("App", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
    mockListadoUnidadesVacio();
  });

  afterEach(() => vi.unstubAllGlobals());

  it("muestra la presentación de Civitas en la ruta de inicio", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Civitas", level: 1 })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Sistema de Gestión Integral de Consorcios")
    ).toBeInTheDocument();
  });

  it.each([
    { ruta: "/consorcios", titulo: "Consorcios" },
    { ruta: "/unidades", titulo: "Unidades funcionales" },
    { ruta: "/residentes", titulo: "Residentes" },
    { ruta: "/profesionales", titulo: "Profesionales" },
    { ruta: "/reclamos", titulo: "Reclamos" },
    { ruta: "/perfil", titulo: "Perfil" },
  ])("muestra $titulo al abrir $ruta", ({ ruta, titulo }) => {
    window.history.replaceState(null, "", ruta);

    render(<App />);

    expect(
      screen.getByRole("heading", { name: titulo, level: 1 })
    ).toBeInTheDocument();
  });

  it("muestra una página de error al abrir una ruta inexistente", () => {
    window.history.replaceState(null, "", "/seccion-inexistente");

    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Página no encontrada", level: 1 })
    ).toBeInTheDocument();
  });
});
