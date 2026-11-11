import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, it, expect } from "vitest";
import Home from "./HomePage";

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
});