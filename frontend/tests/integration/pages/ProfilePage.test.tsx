import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../../../src/App";

describe("Pantalla de perfil", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("muestra los datos de contacto ficticios al abrir /perfil", () => {
    window.history.replaceState(null, "", "/perfil");

    render(<App />);

    const main = screen.getByRole("main");
    const perfil = within(main).getByRole("region", {
      name: "Información del perfil",
    });

    expect(within(perfil).getByText("Nombre y apellido")).toBeVisible();
    expect(within(perfil).getByText("Alex Martínez")).toBeVisible();
    expect(within(perfil).getByText("Correo electrónico")).toBeVisible();
    expect(within(perfil).getByText("alex.martinez@example.com")).toBeVisible();
    expect(within(perfil).getByText("Teléfono")).toBeVisible();
    expect(within(perfil).getByText("+54 11 5555-0100")).toBeVisible();
  });

  it("muestra el rol del usuario de ejemplo", () => {
    window.history.replaceState(null, "", "/perfil");

    render(<App />);

    const main = screen.getByRole("main");

    expect(within(main).getByText("Rol")).toBeVisible();
    expect(within(main).getByText("Administrador")).toBeVisible();
  });

  it("permite consultar la información del perfil desde el menú", async () => {
    const user = userEvent.setup();

    render(<App />);

    const menu = screen.getByRole("navigation", {
      name: "Navegación principal",
    });

    await user.click(within(menu).getByRole("link", { name: "Perfil" }));

    const perfil = await screen.findByRole("region", {
      name: "Información del perfil",
    });

    expect(window.location.pathname).toBe("/perfil");
    expect(perfil).toBeVisible();
    expect(within(perfil).getByText("Alex Martínez")).toBeVisible();
    expect(within(perfil).getByText("Administrador")).toBeVisible();
  });
});
