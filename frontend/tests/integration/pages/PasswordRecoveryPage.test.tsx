import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../../../src/App";

function renderRecuperacion() {
  render(<App />);

  return within(screen.getByRole("main")).getByRole("form", {
    name: "Recuperar contraseña",
  });
}

describe("Recuperación de contraseña simulada", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/recuperar-contrasena");
  });

  it("muestra un formulario accesible para solicitar la recuperación por correo", () => {
    const form = renderRecuperacion();

    expect(
      within(form).getByRole("textbox", { name: "Correo electrónico" })
    ).toBeVisible();
    expect(
      within(form).getByRole("button", { name: "Enviar solicitud" })
    ).toBeVisible();
  });

  it.each([
    { caso: "correo vacío", correo: "" },
    { caso: "correo inválido", correo: "correo-invalido" },
  ])("impide la solicitud con $caso", async ({ correo }) => {
    const user = userEvent.setup();
    const form = renderRecuperacion();
    const emailInput = within(form).getByRole("textbox", {
      name: "Correo electrónico",
    });

    if (correo) await user.type(emailInput, correo);

    await user.click(
      within(form).getByRole("button", { name: "Enviar solicitud" })
    );

    expect(emailInput).toBeInvalid();
    expect(form).toBeVisible();
    expect(window.location.pathname).toBe("/recuperar-contrasena");
    expect(
      screen.queryByText(/solicitud de recuperación simulada/i)
    ).not.toBeInTheDocument();
  });

  it("confirma la solicitud simulada con un correo válido y permite volver al login", async () => {
    const user = userEvent.setup();
    const form = renderRecuperacion();

    await user.type(
      within(form).getByRole("textbox", { name: "Correo electrónico" }),
      "vecina@example.com"
    );
    await user.click(
      within(form).getByRole("button", { name: "Enviar solicitud" })
    );

    expect(await screen.findByRole("status")).toHaveTextContent(
      /solicitud de recuperación simulada/i
    );
    expect(window.location.pathname).toBe("/recuperar-contrasena");

    await user.click(
      within(screen.getByRole("main")).getByRole("link", {
        name: "Volver a iniciar sesión",
      })
    );

    expect(window.location.pathname).toBe("/login");
    expect(
      await screen.findByRole("form", { name: "Iniciar sesión" })
    ).toBeVisible();
  });

  it("permite solicitar la recuperación presionando Enter desde el correo", async () => {
    const user = userEvent.setup();
    const form = renderRecuperacion();

    await user.type(
      within(form).getByRole("textbox", { name: "Correo electrónico" }),
      "otra.persona@example.org"
    );
    await user.keyboard("{Enter}");

    expect(await screen.findByRole("status")).toHaveTextContent(
      /solicitud de recuperación simulada/i
    );
    expect(window.location.pathname).toBe("/recuperar-contrasena");
  });

  it("permite corregir un correo inválido y completar la solicitud", async () => {
    const user = userEvent.setup();
    const form = renderRecuperacion();
    const emailInput = within(form).getByRole("textbox", {
      name: "Correo electrónico",
    });

    await user.type(emailInput, "correo-invalido");
    await user.click(
      within(form).getByRole("button", { name: "Enviar solicitud" })
    );

    expect(emailInput).toBeInvalid();

    await user.clear(emailInput);
    await user.type(emailInput, "vecina@example.com");
    await user.click(
      within(form).getByRole("button", { name: "Enviar solicitud" })
    );

    expect(await screen.findByRole("status")).toHaveTextContent(
      /solicitud de recuperación simulada/i
    );
    expect(window.location.pathname).toBe("/recuperar-contrasena");
  });
});
