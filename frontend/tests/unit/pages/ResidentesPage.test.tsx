import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, it, expect, vi, afterEach } from "vitest";
import ResidentesPage from "../../../src/pages/ResidentesPage";
import * as residentesApi from "../../../src/services/residentes-api.service";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ResidentesPage component", () => {
  it("renderiza el título, el enlace de agregar y la lista paginada de residentes", async () => {
    vi.spyOn(residentesApi, "listarResidentes").mockResolvedValue({
      data: [
        {
          personaId: 1,
          nombre: "Alejandro",
          apellido: "Sabella",
          nombreCompleto: "Alejandro Sabella",
          dni: "4456123",
          email: "alejandro@ejemplo.com",
          telefono: "+54 291 456-7890",
        },
      ],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });

    render(
      <MemoryRouter>
        <ResidentesPage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Residentes", level: 1 })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "+ Agregar Residente" })
    ).toHaveAttribute("href", "/residentes/nuevo");
    expect(await screen.findByText("Alejandro Sabella")).toBeInTheDocument();
    expect(screen.getByText("4456123")).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Paginación de resultados" })
    ).toBeInTheDocument();
  });

  it("envía los filtros combinados y orden a la API al buscar", async () => {
    const spy = vi.spyOn(residentesApi, "listarResidentes").mockResolvedValue({
      data: [],
      meta: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });

    render(
      <MemoryRouter>
        <ResidentesPage />
      </MemoryRouter>
    );

    await waitFor(() => expect(spy).toHaveBeenCalledTimes(1));

    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Carolina" },
    });
    fireEvent.change(screen.getByLabelText("Orden por ID"), {
      target: { value: "desc" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Buscar" }));

    await waitFor(() =>
      expect(spy).toHaveBeenLastCalledWith({
        page: 1,
        limit: 10,
        nombre: "Carolina",
        apellido: undefined,
        dni: undefined,
        order: "desc",
      })
    );
  });
});