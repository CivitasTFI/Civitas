import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, it, expect } from "vitest";
import ResidentesPage from "./ResidentesPage";

describe("ResidentesPage component", () => {
  it("renderiza el título, el botón de agregar y la lista de residentes", () => {
    render(
      <MemoryRouter>
        <ResidentesPage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Residentes", level: 1 })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "+ Agregar Residente" })
    ).toBeInTheDocument();
    expect(screen.getByText("Martín Alcaraz")).toBeInTheDocument();
    expect(screen.getByText("Piso 4 - Dpto B")).toBeInTheDocument();
  });

  it("filtra la lista al escribir en el campo de búsqueda", () => {
    render(
      <MemoryRouter>
        <ResidentesPage />
      </MemoryRouter>
    );

    const inputBusqueda = screen.getByPlaceholderText(
      "Buscar por nombre o unidad..."
    );

    fireEvent.change(inputBusqueda, { target: { value: "Carolina" } });

    expect(screen.getByText("Carolina Gómez")).toBeInTheDocument();
    expect(screen.queryByText("Martín Alcaraz")).not.toBeInTheDocument();
  });

  it("muestra la paginación integrada al pie de la tabla", () => {
    render(
      <MemoryRouter>
        <ResidentesPage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("navigation", { name: "Paginación de resultados" })
    ).toBeInTheDocument();
  });
});