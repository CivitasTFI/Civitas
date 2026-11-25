import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, it, expect, vi, afterEach } from "vitest";
import ResidentesPage from "../ResidentesPage";
import ResidenteDetailPage from "../ResidenteDetailPage";
import ResidenteFormPage from "../ResidenteFormPage";
import { apiService } from "../../services/ApiService";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Módulo UI y CRUD Residentes", () => {
  it("carga y muestra el listado de residentes desde apiService", async () => {
    vi.spyOn(apiService, "getResidentes").mockResolvedValue({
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
        {
          personaId: 2,
          nombre: "Carolina",
          apellido: "Gómez",
          nombreCompleto: "Carolina Gómez",
          dni: "40112987",
          email: "carolina@ejemplo.com",
          telefono: "+54 291 411-2233",
        },
      ],
      meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
    });

    render(
      <MemoryRouter initialEntries={["/residentes"]}>
        <Routes>
          <Route path="/residentes" element={<ResidentesPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("Alejandro Sabella")).toBeInTheDocument();
    expect(screen.getByText("Carolina Gómez")).toBeInTheDocument();
  });

  it("renderiza el detalle completo de un residente en /residentes/:id", async () => {
    vi.spyOn(apiService, "getResidente").mockResolvedValue({
      personaId: 1,
      nombre: "Alejandro",
      apellido: "Sabella",
      nombreCompleto: "Alejandro Sabella",
      dni: "4456123",
      email: "alejandro@ejemplo.com",
      telefono: "+54 291 456-7890",
    });

    render(
      <MemoryRouter initialEntries={["/residentes/1"]}>
        <Routes>
          <Route path="/residentes/:id" element={<ResidenteDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", { name: "Alejandro Sabella", level: 1 })
    ).toBeInTheDocument();
    expect(screen.getByText("4456123")).toBeInTheDocument();
  });

  it("muestra mensaje cuando el residente solicitado no existe", async () => {
    vi.spyOn(apiService, "getResidente").mockRejectedValue(
      new Error("Residente no encontrado")
    );

    render(
      <MemoryRouter initialEntries={["/residentes/999"]}>
        <Routes>
          <Route path="/residentes/:id" element={<ResidenteDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", { name: "Residente no encontrado" })
    ).toBeInTheDocument();
  });

  it("valida campos obligatorios y guarda un nuevo residente mediante POST", async () => {
    const createSpy = vi.spyOn(apiService, "createResidente").mockResolvedValue({
      personaId: 15,
      nombre: "Juan",
      apellido: "Pérez",
      nombreCompleto: "Juan Pérez",
      dni: "34123456",
      email: "juan.perez@ejemplo.com",
      telefono: "+54 291 400-1122",
    });

    vi.spyOn(apiService, "getResidente").mockResolvedValue({
      personaId: 15,
      nombre: "Juan",
      apellido: "Pérez",
      nombreCompleto: "Juan Pérez",
      dni: "34123456",
      email: "juan.perez@ejemplo.com",
      telefono: "+54 291 400-1122",
    });

    render(
      <MemoryRouter initialEntries={["/residentes/nuevo"]}>
        <Routes>
          <Route path="/residentes/nuevo" element={<ResidenteFormPage />} />
          <Route path="/residentes/:id" element={<ResidenteDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: "Guardar residente" }));
    expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/^Nombre/i), {
      target: { value: "Juan" },
    });
    fireEvent.change(screen.getByLabelText(/^Apellido/i), {
      target: { value: "Pérez" },
    });
    fireEvent.change(screen.getByLabelText(/^DNI/i), {
      target: { value: "34123456" },
    });
    fireEvent.change(screen.getByLabelText(/Correo Electrónico/i), {
      target: { value: "juan.perez@ejemplo.com" },
    });
    fireEvent.change(screen.getByLabelText(/Teléfono/i), {
      target: { value: "+54 291 400-1122" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Guardar residente" }));

    await waitFor(() =>
      expect(createSpy).toHaveBeenCalledWith({
        nombre: "Juan",
        apellido: "Pérez",
        dni: "34123456",
        email: "juan.perez@ejemplo.com",
        telefono: "+54 291 400-1122",
      })
    );

    expect(
      await screen.findByRole("heading", { name: "Juan Pérez", level: 1 })
    ).toBeInTheDocument();
  });

  it("precarga datos en edición y actualiza mediante PUT", async () => {
    vi.spyOn(apiService, "getResidente").mockResolvedValue({
      personaId: 1,
      nombre: "Alejandro",
      apellido: "Sabella",
      nombreCompleto: "Alejandro Sabella",
      dni: "4456123",
      email: "alejandro@ejemplo.com",
      telefono: "+54 291 456-7890",
    });

    const updateSpy = vi.spyOn(apiService, "updateResidente").mockResolvedValue({
      personaId: 1,
      nombre: "Alejandro",
      apellido: "Sabella",
      nombreCompleto: "Alejandro Sabella",
      dni: "4456123",
      email: "nuevo@ejemplo.com",
      telefono: "+54 291 456-7890",
    });

    render(
      <MemoryRouter initialEntries={["/residentes/1/editar"]}>
        <Routes>
          <Route path="/residentes/:id/editar" element={<ResidenteFormPage />} />
          <Route path="/residentes/:id" element={<ResidenteDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    const emailInput = await screen.findByLabelText(/Correo Electrónico/i);
    expect(emailInput).toHaveValue("alejandro@ejemplo.com");

    fireEvent.change(emailInput, { target: { value: "nuevo@ejemplo.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() =>
      expect(updateSpy).toHaveBeenCalledWith(1, {
        nombre: "Alejandro",
        apellido: "Sabella",
        dni: "4456123",
        email: "nuevo@ejemplo.com",
        telefono: "+54 291 456-7890",
      })
    );
  });
});