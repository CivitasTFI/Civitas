import { act, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, it, expect, vi, afterEach } from "vitest";
import ResidentesPage from "../../../src/pages/ResidentesPage";
import ResidenteDetailPage from "../../../src/pages/ResidenteDetailPage";
import ResidenteFormPage from "../../../src/pages/ResidenteFormPage";
import { ApiError } from "../../../src/services/http-client.service";
import * as residentesApi from "../../../src/services/residentes-api.service";
import type { Residente } from "../../../src/types/residente.types";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Módulo UI y CRUD Residentes", () => {
  it("carga y muestra el listado de residentes desde el servicio de Residentes", async () => {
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
    vi.spyOn(residentesApi, "obtenerResidente").mockResolvedValue({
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
    vi.spyOn(residentesApi, "obtenerResidente").mockRejectedValue(
      new ApiError(404, "NOT_FOUND", "Residente no encontrado")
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
    const createSpy = vi.spyOn(residentesApi, "crearResidente").mockResolvedValue({
      personaId: 15,
      nombre: "Juan",
      apellido: "Pérez",
      nombreCompleto: "Juan Pérez",
      dni: "34123456",
      email: "juan.perez@ejemplo.com",
      telefono: "+54 291 400-1122",
    });

    vi.spyOn(residentesApi, "obtenerResidente").mockResolvedValue({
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

  it("mantiene el listado si el alta responde después de abandonar el formulario", async () => {
    let resolver!: (residente: Residente) => void;
    const alta = new Promise<Residente>((resolve) => { resolver = resolve; });
    const crear = vi.spyOn(residentesApi, "crearResidente").mockReturnValue(alta);
    const datos = {
      personaId: 15, nombre: "Ana", apellido: "Pérez", dni: "30100200",
      email: "ana@example.com", telefono: "", nombreCompleto: "Ana Pérez",
    };

    render(
      <MemoryRouter initialEntries={["/residentes/nuevo"]}>
        <Routes>
          <Route path="/residentes/nuevo" element={<ResidenteFormPage />} />
          <Route path="/residentes" element={<h1>Listado de residentes</h1>} />
          <Route path="/residentes/:id" element={<h1>Detalle</h1>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: datos.nombre } });
    fireEvent.change(screen.getByLabelText("Apellido"), { target: { value: datos.apellido } });
    fireEvent.change(screen.getByLabelText("DNI"), { target: { value: datos.dni } });
    fireEvent.change(screen.getByLabelText("Correo Electrónico"), { target: { value: datos.email } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar residente" }));
    await waitFor(() => expect(crear).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole("link", { name: "Cancelar" }));
    await act(async () => resolver(datos));

    expect(screen.getByRole("heading", { name: "Listado de residentes" })).toBeVisible();
  });

  it("precarga datos en edición y actualiza mediante PUT", async () => {
    vi.spyOn(residentesApi, "obtenerResidente").mockResolvedValue({
      personaId: 1,
      nombre: "Alejandro",
      apellido: "Sabella",
      nombreCompleto: "Alejandro Sabella",
      dni: "4456123",
      email: "alejandro@ejemplo.com",
      telefono: "+54 291 456-7890",
    });

    const updateSpy = vi.spyOn(residentesApi, "actualizarResidente").mockResolvedValue({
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

  it.each([
    ["una validación de la API", new ApiError(400, "VALIDATION_ERROR", "El correo electrónico no es válido.")],
    ["un fallo de red", new Error("No se pudo conectar con el servidor.")],
  ])("conserva el borrador y permite reintentar después de %s", async (_, error) => {
    const residente = {
      personaId: 1,
      nombre: "Alejandro",
      apellido: "Sabella",
      nombreCompleto: "Alejandro Sabella",
      dni: "4456123",
      email: "alejandro@ejemplo.com",
      telefono: "",
    };
    const actualizado = { ...residente, email: "nuevo@ejemplo.com" };

    vi.spyOn(residentesApi, "obtenerResidente")
      .mockResolvedValueOnce(residente)
      .mockResolvedValueOnce(actualizado);
    const actualizar = vi.spyOn(residentesApi, "actualizarResidente")
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce(actualizado);

    render(
      <MemoryRouter initialEntries={["/residentes/1/editar"]}>
        <Routes>
          <Route path="/residentes/:id/editar" element={<ResidenteFormPage />} />
          <Route path="/residentes/:id" element={<ResidenteDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const email = await screen.findByLabelText("Correo Electrónico");
    fireEvent.change(email, { target: { value: actualizado.email } });
    const guardar = screen.getByRole("button", { name: "Guardar cambios" });
    fireEvent.click(guardar);

    expect(await screen.findByRole("alert")).toHaveTextContent(error.message);
    expect(email).toHaveValue(actualizado.email);
    expect(guardar).toBeEnabled();
    expect(screen.queryByText("Residente actualizado correctamente.")).not.toBeInTheDocument();

    fireEvent.click(guardar);

    expect(await screen.findByText("Residente actualizado correctamente.")).toBeVisible();
    expect(actualizar).toHaveBeenCalledTimes(2);
    expect(actualizar).toHaveBeenLastCalledWith(1, expect.objectContaining({ email: actualizado.email }));
  });
});
