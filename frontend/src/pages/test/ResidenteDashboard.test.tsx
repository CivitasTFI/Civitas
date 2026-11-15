import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, it, expect } from "vitest";
import ResidenteDashboard from "../ResidenteDashboard";

describe("ResidenteDashboard page component", () => {
  it("renderiza el saludo al residente y los datos de su unidad funcional", () => {
    render(
      <MemoryRouter>
        <ResidenteDashboard />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: /Hola, Martín/i, level: 1 })
    ).toBeInTheDocument();
    expect(screen.getByText("Piso 4 - Dpto B")).toBeInTheDocument();
  });

  it("muestra el resumen de la expensa pendiente con su monto y botón de pago", () => {
    render(
      <MemoryRouter>
        <ResidenteDashboard />
      </MemoryRouter>
    );

    expect(screen.getByText("$ 48.500,00")).toBeInTheDocument();
    expect(screen.getByText("Pendiente")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Pagar Expensas" })
    ).toBeInTheDocument();
  });

  it("renderiza todos los accesos rápidos navegables del residente", () => {
    render(
      <MemoryRouter>
        <ResidenteDashboard />
      </MemoryRouter>
    );

    expect(screen.getByText("Mis Expensas")).toBeInTheDocument();
    expect(screen.getByText("Nuevo Reclamo")).toBeInTheDocument();
    expect(screen.getByText("Espacios Comunes")).toBeInTheDocument();
    expect(screen.getByText("Comunidad & Avisos")).toBeInTheDocument();
  });
});