import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, it, expect } from "vitest";
import ResidenteDashboard from "../../../src/pages/ResidenteDashboard";

describe("ResidenteDashboard page component", () => {
  it("renderiza el saludo al residente y los datos de su unidad funcional", () => {
    render(
      <MemoryRouter>
        <ResidenteDashboard />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: /Hola, Alex/i, level: 1 })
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

    expect(screen.getByRole("link", { name: /Mis Expensas/i })).toHaveAttribute("href", "/mis-expensas");
    expect(screen.getByRole("link", { name: /Nuevo Reclamo/i })).toHaveAttribute("href", "/reclamos/nuevo");
    expect(screen.getByRole("link", { name: /Espacios Comunes/i })).toHaveAttribute("href", "/reservas");
    expect(screen.getByRole("link", { name: /Comunidad & Avisos/i })).toHaveAttribute("href", "/avisos");
  });
});
