import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, it, expect } from "vitest";
import ResidentesPage from "../ResidentesPage";
import ResidenteDetailPage from "../ResidenteDetailPage";
import ResidenteFormPage from "../ResidenteFormPage";

describe("Módulo UI Residentes (Sprint 2)", () => {
  it("carga y muestra el listado de residentes mediante lectura GET mock", async () => {
    render(
      <MemoryRouter initialEntries={["/residentes"]}>
        <Routes>
          <Route path="/residentes" element={<ResidentesPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("Pepe Argento")).toBeInTheDocument();
    expect(screen.getByText("Carolina Gómez")).toBeInTheDocument();
  });

  it("renderiza el detalle completo de un residente en /residentes/:id", async () => {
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
    expect(screen.getByText("4.456.123")).toBeInTheDocument();
    expect(screen.getByText("Piso 4 - Dpto B")).toBeInTheDocument();
  });

  it("muestra mensaje cuando el residente solicitado no existe", async () => {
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

  it("valida campos obligatorios y formato en el formulario de alta sin guardar", () => {
    render(
      <MemoryRouter initialEntries={["/residentes/nuevo"]}>
        <Routes>
          <Route path="/residentes/nuevo" element={<ResidenteFormPage />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: "Validar residente" }));

    expect(
      screen.getByText("Ingresá el nombre completo (mínimo 3 caracteres).")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Ingresá un correo electrónico válido.")
    ).toBeInTheDocument();

    // Usamos regex porque el <label> incluye el texto de alerta cuando hay error
    fireEvent.change(screen.getByLabelText(/Nombre y Apellido/i), {
      target: { value: "Juan Pérez" },
    });
    fireEvent.change(screen.getByLabelText(/DNI/i), {
      target: { value: "34.123.456" },
    });
    fireEvent.change(screen.getByLabelText(/Unidad Funcional/i), {
      target: { value: "Piso 2 - Dpto A" },
    });
    fireEvent.change(screen.getByLabelText(/Correo Electrónico/i), {
      target: { value: "juan.perez@ejemplo.com" },
    });
    fireEvent.change(screen.getByLabelText(/Teléfono/i), {
      target: { value: "+54 291 400-1122" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Validar residente" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      /Formulario validado correctamente/i
    );
  });
});