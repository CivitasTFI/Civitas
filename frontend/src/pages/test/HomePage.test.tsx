import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, it, expect } from "vitest";
import Home from "../Home";

describe("Home page component", () => {
  it("renderiza el título principal 'Civitas' y el subtítulo del sistema", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Civitas", level: 1 })
    ).toBeInTheDocument();

    expect(
      screen.getByText("Sistema de Gestión Integral de Consorcios")
    ).toBeInTheDocument();
  });

  it("muestra tarjetas de estadísticas identificadas como mock y los 5 accesos rápidos", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(screen.getByText("Datos de ejemplo (Mock)")).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /Consorcios/i })).toHaveAttribute("href", "/consorcios");
    expect(screen.getByRole("link", { name: /Unidades funcionales/i })).toHaveAttribute("href", "/unidades");
    expect(screen.getByRole("link", { name: /Residentes/i })).toHaveAttribute("href", "/residentes");
    expect(screen.getByRole("link", { name: /Profesionales/i })).toHaveAttribute("href", "/profesionales");
    expect(screen.getByRole("link", { name: /Reclamos/i })).toHaveAttribute("href", "/reclamos");
  });
});